import type { Metadata, Viewport } from "next";
import "../../../public/worlds/mockup.css";
import "../../../public/worlds/flamel-brand.css";
import "../../../public/worlds/ambience-actors.css";
import "../../../public/worlds/ambience-atmosphere.css";
import "../../../public/worlds/ambience-battle.css";
import "../../../public/worlds/pirate-theme.css";
import "../../../public/worlds/flamel-screens.css";

export const metadata: Metadata = {
  title: "Flamel · Ton cours devient une aventure",
  description: "Photographie ton cours, rencontre les habitants et relève le défi du savoir.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#171a30",
};

export default function DemoLayout({ children }: { children: React.ReactNode }) {
  return children;
}
