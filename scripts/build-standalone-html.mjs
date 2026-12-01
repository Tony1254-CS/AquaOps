import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as esbuild from "esbuild";
import { compile, optimize } from "@tailwindcss/node";
import { Scanner } from "@tailwindcss/oxide";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const SRC_DIR = path.join(ROOT, "src");
const OUT_DIR = path.join(ROOT, "export");
const OUT_FILE = path.join(OUT_DIR, "aquaops-standalone.html");

/**
 * Compile Tailwind v4 + globals.css directly from src/ without touching Next.js output.
 */
async function buildCss() {
  const globalsPath = path.join(SRC_DIR, "app", "globals.css");
  const cssSrc = fs.readFileSync(globalsPath, "utf8");

  const compiler = await compile(cssSrc, {
    base: path.dirname(globalsPath),
    onDependency: () => {},
  });

  const scanner = new Scanner({
    sources: [
      {
        base: SRC_DIR,
        pattern: "**/*.{ts,tsx}",
        negated: false,
      },
    ],
  });

  const candidates = scanner.scan();
  const built = compiler.build(candidates);

  // Define font variables cleanly so Geist + fallbacks work seamlessly offline
  const fontVarsCss = `
:root {
  --font-geist-sans: "Geist", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  --font-geist-mono: "Geist Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
}
`;

  let fontFacesCss = "";
  const mediaDir = path.join(ROOT, ".next", "static", "media");
  if (fs.existsSync(mediaDir)) {
    const files = fs.readdirSync(mediaDir);
    const geistSansWoff2 = files.find((f) => f.startsWith("605ce01b664af129-s.p.") && f.endsWith(".woff2"));
    const geistMonoWoff2 = files.find((f) => f.startsWith("07a39a8a4660cc7c-s.p.") && f.endsWith(".woff2"));

    if (geistSansWoff2) {
      const b64 = fs.readFileSync(path.join(mediaDir, geistSansWoff2)).toString("base64");
      fontFacesCss += `@font-face{font-family:"Geist";font-style:normal;font-weight:100 900;font-display:swap;src:url("data:font/woff2;base64,${b64}") format("woff2");}\n`;
    }
    if (geistMonoWoff2) {
      const b64 = fs.readFileSync(path.join(mediaDir, geistMonoWoff2)).toString("base64");
      fontFacesCss += `@font-face{font-family:"Geist Mono";font-style:normal;font-weight:100 900;font-display:swap;src:url("data:font/woff2;base64,${b64}") format("woff2");}\n`;
    }
  }

  const combined = fontFacesCss + "\n" + fontVarsCss + "\n" + built;
  const optimized = optimize(combined, { minify: true });
  return optimized.code.replace(/<\/(style)/gi, "<\\/$1");
}

/**
 * Virtual Next.js shim plugin so existing src/ files remain 100% untouched.
 */
function createStandalonePlugin() {
  const ROUTER_SOURCE = `
import * as React from "react";

function parseTarget(raw) {
  if (!raw) return { pathname: "/", search: "" };
  let cleaned = String(raw).trim();
  if (cleaned.startsWith("#")) cleaned = cleaned.slice(1);
  if (!cleaned) return { pathname: "/", search: "" };
  const qIndex = cleaned.indexOf("?");
  let pathname = qIndex >= 0 ? cleaned.slice(0, qIndex) : cleaned;
  const search = qIndex >= 0 ? cleaned.slice(qIndex) : "";
  if (!pathname.startsWith("/")) pathname = "/" + pathname;
  if (pathname.length > 1 && pathname.endsWith("/")) pathname = pathname.slice(0, -1);
  return { pathname, search };
}

function getInitialLocation() {
  if (typeof window === "undefined") return { pathname: "/", search: "" };
  const rawHash = window.location.hash ? window.location.hash.slice(1) : "";
  if (rawHash) {
    const parsed = parseTarget(rawHash);
    window.__AQUAOPS_SEARCH__ = parsed.search;
    return parsed;
  }
  return { pathname: "/", search: window.location.search || "" };
}

let currentLoc = getInitialLocation();
const listeners = new Set();

function emit() {
  for (const fn of listeners) fn();
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function getSnapshot() {
  return currentLoc;
}

export function navigate(url, replace = false) {
  const next = parseTarget(url);
  currentLoc = next;
  if (typeof window !== "undefined") {
    window.__AQUAOPS_SEARCH__ = next.search;
    const nextHash = "#" + next.pathname + next.search;
    try {
      if (replace) {
        window.history.replaceState(null, "", nextHash);
      } else {
        window.location.hash = nextHash;
      }
    } catch {
      try {
        window.location.hash = nextHash;
      } catch {}
    }
    requestAnimationFrame(() => {
      const mainEl = document.querySelector("main");
      if (mainEl) mainEl.scrollTop = 0;
    });
  }
  emit();
}

if (typeof window !== "undefined") {
  window.addEventListener("hashchange", () => {
    const rawHash = window.location.hash ? window.location.hash.slice(1) : "";
    const next = parseTarget(rawHash || "/");
    if (next.pathname !== currentLoc.pathname || next.search !== currentLoc.search) {
      currentLoc = next;
      window.__AQUAOPS_SEARCH__ = next.search;
      emit();
    }
  });
}
`;

  const NEXT_LINK_SOURCE = `
import * as React from "react";
import { navigate } from "virtual:aquaops-router";

export default function Link({ href, children, onClick, replace, prefetch, ...rest }) {
  const target = typeof href === "string" ? href : (href && href.pathname) || "/";
  return React.createElement(
    "a",
    {
      ...rest,
      href: "#" + target,
      onClick: (e) => {
        if (onClick) onClick(e);
        if (e.defaultPrevented) return;
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        if (/^https?:\\/\\//i.test(target)) return;
        e.preventDefault();
        navigate(target, Boolean(replace));
      },
    },
    children
  );
}
`;

  const NEXT_NAV_SOURCE = `
import * as React from "react";
import { subscribe, getSnapshot, navigate } from "virtual:aquaops-router";

function useRouteSnapshot() {
  return React.useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

export function usePathname() {
  return useRouteSnapshot().pathname;
}

export function useSearchParams() {
  const { search } = useRouteSnapshot();
  return React.useMemo(() => new URLSearchParams(search), [search]);
}

export function useRouter() {
  return React.useMemo(
    () => ({
      push: (href) => navigate(href, false),
      replace: (href) => navigate(href, true),
      back: () => typeof window !== "undefined" && window.history.back(),
      forward: () => typeof window !== "undefined" && window.history.forward(),
      refresh: () => {},
      prefetch: async () => {},
    }),
    []
  );
}
`;

  const ENTRY_SOURCE = `
import * as React from "react";
import { createRoot } from "react-dom/client";
import { subscribe, getSnapshot, navigate } from "virtual:aquaops-router";
import { ShellLayout } from "@/components/layout/shell-layout";
import HomePage from "@/app/page";
import CommandCenterPage from "@/app/command-center/page";
import DataStudioPage from "@/app/data-studio/page";
import ProcessMapPage from "@/app/process-map/page";
import IncidentsPage from "@/app/incidents/page";
import FlightRecorderPage from "@/app/flight-recorder/page";
import InvestigationPage from "@/app/investigation/page";
import ResolutionPage from "@/app/resolution/page";

const ROUTE_MAP = {
  "/": HomePage,
  "/command-center": CommandCenterPage,
  "/data-studio": DataStudioPage,
  "/process-map": ProcessMapPage,
  "/incidents": IncidentsPage,
  "/flight-recorder": FlightRecorderPage,
  "/investigation": InvestigationPage,
  "/resolution": ResolutionPage,
};

class RouteErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  componentDidUpdate(prevProps) {
    if (prevProps.routeKey !== this.props.routeKey && this.state.error) {
      this.setState({ error: null });
    }
  }
  render() {
    if (this.state.error) {
      return React.createElement(
        "div",
        { className: "rounded-2xl border border-[#F5C2C2] bg-[#FCEDED] p-6 text-[#263B38] space-y-3" },
        React.createElement("h2", { className: "text-base font-bold text-[#D45F5F]" }, "View Render Error"),
        React.createElement("p", { className: "text-xs font-mono" }, String(this.state.error?.message || this.state.error)),
        React.createElement(
          "button",
          {
            onClick: () => navigate("/command-center"),
            className: "px-3 py-1.5 rounded-lg bg-[#174F49] text-white text-xs font-semibold",
          },
          "Return to Command Center"
        )
      );
    }
    return this.props.children;
  }
}

function StandaloneApp() {
  const loc = React.useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  const PageComponent = ROUTE_MAP[loc.pathname] || HomePage;
  const routeKey = loc.pathname + loc.search;

  return React.createElement(
    ShellLayout,
    null,
    React.createElement(
      RouteErrorBoundary,
      { routeKey },
      React.createElement(PageComponent, { key: routeKey })
    )
  );
}

const mountNode = document.getElementById("root");
if (mountNode) {
  createRoot(mountNode).render(React.createElement(StandaloneApp));
}
`;

  return {
    name: "aquaops-standalone",
    setup(build) {
      build.onResolve({ filter: /^virtual:/ }, (args) => ({
        path: args.path,
        namespace: "virtual-aquaops",
      }));

      build.onResolve({ filter: /^next\/link$/ }, () => ({
        path: "next/link",
        namespace: "virtual-aquaops",
      }));

      build.onResolve({ filter: /^next\/navigation$/ }, () => ({
        path: "next/navigation",
        namespace: "virtual-aquaops",
      }));

      // Resolve TypeScript path alias @/* -> src/*
      build.onResolve({ filter: /^@\// }, (args) => {
        const rel = args.path.slice(2);
        const candidates = [
          path.join(SRC_DIR, rel),
          path.join(SRC_DIR, rel + ".tsx"),
          path.join(SRC_DIR, rel + ".ts"),
          path.join(SRC_DIR, rel, "index.tsx"),
          path.join(SRC_DIR, rel, "index.ts"),
        ];
        for (const c of candidates) {
          if (fs.existsSync(c) && fs.statSync(c).isFile()) {
            return { path: c };
          }
        }
        return undefined;
      });

      build.onLoad({ filter: /.*/, namespace: "virtual-aquaops" }, (args) => {
        if (args.path === "virtual:aquaops-router") {
          return { contents: ROUTER_SOURCE, loader: "js", resolveDir: ROOT };
        }
        if (args.path === "virtual:aquaops-entry") {
          return { contents: ENTRY_SOURCE, loader: "tsx", resolveDir: ROOT };
        }
        if (args.path === "next/link") {
          return { contents: NEXT_LINK_SOURCE, loader: "js", resolveDir: ROOT };
        }
        if (args.path === "next/navigation") {
          return { contents: NEXT_NAV_SOURCE, loader: "js", resolveDir: ROOT };
        }
        return undefined;
      });

      // Patch window.location.search reads in-memory so query links (?id=, ?tab=, ?incidentId=) work under file://
      build.onLoad({ filter: /\.(ts|tsx)$/ }, (args) => {
        if (args.path.includes("node_modules")) return undefined;
        let contents = fs.readFileSync(args.path, "utf8");
        if (contents.includes("window.location.search")) {
          contents = contents.replaceAll(
            "window.location.search",
            "(window.__AQUAOPS_SEARCH__ ?? window.location.search)"
          );
        }
        return {
          contents,
          loader: args.path.endsWith(".tsx") ? "tsx" : "ts",
        };
      });
    },
  };
}

async function buildBundle() {
  const result = await esbuild.build({
    entryPoints: ["virtual:aquaops-entry"],
    bundle: true,
    write: false,
    minify: true,
    format: "iife",
    platform: "browser",
    target: ["es2020", "chrome90", "firefox90", "safari15"],
    jsx: "automatic",
    define: {
      "process.env.NODE_ENV": '"production"',
    },
    plugins: [createStandalonePlugin()],
  });

  const jsCode = result.outputFiles[0].text;
  // Prevent any accidental </script> sequence inside string literals from closing HTML <script>
  return jsCode.replace(/<\/(script)/gi, "<\\/$1");
}

async function main() {
  const t0 = Date.now();
  console.log("Compiling Tailwind v4 styles from src/app/globals.css...");
  const css = await buildCss();

  console.log("Bundling AquaOps React application into standalone browser bundle...");
  const js = await buildBundle();

  const iconTags = [];
  const svgIconPath = path.join(SRC_DIR, "app", "icon.svg");
  if (fs.existsSync(svgIconPath)) {
    const svgB64 = fs.readFileSync(svgIconPath).toString("base64");
    iconTags.push(`<link rel="icon" type="image/svg+xml" href="data:image/svg+xml;base64,${svgB64}" />`);
  }
  const faviconPath = path.join(SRC_DIR, "app", "favicon.ico");
  if (fs.existsSync(faviconPath)) {
    const icoB64 = fs.readFileSync(faviconPath).toString("base64");
    iconTags.push(`<link rel="icon" type="image/x-icon" sizes="any" href="data:image/x-icon;base64,${icoB64}" />`);
  }
  const faviconTag = iconTags.join("\n  ");

  const html = `<!DOCTYPE html>
<html lang="en" class="h-full antialiased">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>AquaOps — Environmental Intelligence Platform (Standalone)</title>
  ${faviconTag}
  <style>${css}</style>
</head>
<body class="min-h-full bg-[#F6F9F8] text-[#263B38] font-sans selection:bg-[#B9DED3] selection:text-[#174F49]">
  <div id="root"></div>
  <script>${js}</script>
</body>
</html>
`;

  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(OUT_FILE, html, "utf8");

  const sizeKb = (Buffer.byteLength(html, "utf8") / 1024).toFixed(1);
  console.log(`Built single-file HTML: ${OUT_FILE} (${sizeKb} KB) in ${Date.now() - t0}ms`);
}

main().catch((err) => {
  console.error("Failed to build standalone HTML:", err);
  process.exit(1);
});
