import type { Metadata } from "next";
import DemoConsole from "@/components/sections/DemoConsole";

export const metadata: Metadata = {
  title: "Talk to Riya — live demo",
  description:
    "Try NYRA's voice agent in your browser. Tap the mic and speak, or type a command, and watch Riya respond.",
};

export default function DemoPage() {
  return <DemoConsole />;
}
