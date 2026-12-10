import type { Metadata, Viewport } from "next";
import { Space_Grotesk } from "next/font/google";
import "../styles/orbit.scss";

// Une seule typo d'affichage ; le texte courant utilise la police système (zéro téléchargement).
const display = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  display: "swap",
  variable: "--display",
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
    images: [{ url: "/logo-portfolio.PNG", width: 512, height: 512, alt: "Logo Evans Djossouvi" }],
  },
  keywords: ["Développeur Fullstack", "React.js", "Node.js", "Next.js", "Portfolio", "Evans Djossouvi"],
  alternates: { canonical: "https://evansdjossouvi.com/" },
};

export const viewport: Viewport = {
  themeColor: "#05060d",
  colorScheme: "dark",
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr" className={display.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
