import type { Metadata } from "next";
import { Geist_Mono, Poppins } from "next/font/google";
import { ThemeProvider } from "next-themes";
import { Ripple } from "@/components/ripple";
import { getPublicPage } from "@/lib/data";
import { siteUrl } from "@/lib/env";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: "Olynk",
  description: "Tus links y tus productos digitales en una sola página.",
};

const poppins = Poppins({
  variable: "--font-poppins",
  weight: ["400", "500", "600", "700"],
  display: "swap",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  display: "swap",
  subsets: ["latin"],
});

/** Tema con el que abre la página si el visitante no eligió uno (lo decide el creador). */
async function defaultTheme(): Promise<"system" | "light" | "dark"> {
  try {
    return (await getPublicPage()).profile.default_theme ?? "system";
  } catch {
    return "system";
  }
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body
        className={`${poppins.variable} ${geistMono.variable} font-sans antialiased`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme={await defaultTheme()}
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
        <Ripple />
      </body>
    </html>
  );
}
