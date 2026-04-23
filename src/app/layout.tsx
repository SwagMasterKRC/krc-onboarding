import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "KRC New Hire Onboarding Training",
  description: "Kurtin Robotics Company — new hire training platform",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
