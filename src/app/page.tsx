import type { Metadata } from "next";
import { LandingPage } from "@/components/landing/landing-page";

export const metadata: Metadata = {
  title: "AquaOps — Clear evidence. Better water.",
  description:
    "Evidence intelligence for textile wastewater teams. Bring records, engineering investigations and verified corrective actions into one connected workspace.",
};

export default function HomePage() {
  return <LandingPage />;
}
