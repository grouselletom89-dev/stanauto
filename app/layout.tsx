import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Stan Auto — Gestion",
  description: "Gestion des achats, ventes et du stock Stan Auto",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
