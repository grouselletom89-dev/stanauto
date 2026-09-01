import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Stan Auto — Centre de gestion",
  description: "Tableau de bord Stan Auto connecté au Google Sheet en lecture seule.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="fr"><body>{children}</body></html>;
}
