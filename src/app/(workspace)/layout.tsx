import { ShellLayout } from "@/components/layout/shell-layout";

export default function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  return <ShellLayout>{children}</ShellLayout>;
}
