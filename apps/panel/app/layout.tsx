import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DeployPanel",
  description: "Self-hosted VPS and dedicated server control panel"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
