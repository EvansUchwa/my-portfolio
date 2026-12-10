import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, JetBrains_Mono } from "next/font/google";
import { Toaster } from "sonner";
import "../styles/table.scss";

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  display: "swap",
  variable: "--f-display",
});
const mono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "600"],
  display: "swap",
  variable: "--f-mono",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://evansdjossouvi.com"),
  title: "Evans Djossouvi | Développeur Fullstack",
  applicationName: "Portfolio - Evans Djossouvi",
  description:
    "Evans Djossouvi est un développeur fullstack spécialisé en React.js, Node.js, Next.js et Capacitor. Conception de solutions SaaS performantes et scalables.",
  icons: "/logo.ico",
  openGraph: {
    type: "website",
    locale: "fr_FR",
    url: "https://evansdjossouvi.com/",
    siteName: "Evans Djossouvi",
    title: "Evans Djossouvi | Développeur Fullstack",
    description:
      "Développeur fullstack spécialisé en React.js, Node.js, Next.js. Solutions web et SaaS sur mesure.",
    images: [
      {
        url: "/logo-portfolio.PNG",
        width: 512,
        height: 512,
        alt: "Logo Evans Djossouvi",
      },
    ],
  },
  keywords: [
    "Développeur Fullstack",
    "React.js",
    "Node.js",
    "Next.js",
    "Portfolio",
    "Evans Djossouvi",
  ],
  alternates: {
    canonical: "https://evansdjossouvi.com/",
  },
};

export const viewport: Viewport = {
  themeColor: "#0e2620",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className={`${display.variable} ${mono.variable}`}>
      <body>
        <Toaster richColors position="top-center" />
        {children}
      </body>
    </html>
  );
}
