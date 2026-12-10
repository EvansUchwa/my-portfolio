import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, VT323 } from "next/font/google";
import "../styles/tv.scss";

const sans = Bricolage_Grotesque({
  subsets: ["latin"],
  display: "swap",
  variable: "--f-sans",
});

const osd = VT323({
  subsets: ["latin"],
  weight: "400",
  display: "swap",
  variable: "--f-osd",
});

// Applies the saved remote style before the first paint (no flash).
const themeBoot = `try{document.documentElement.dataset.theme=localStorage.getItem("tv-theme")||"sombre"}catch(e){}`;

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
  themeColor: "#0b0b10",
  colorScheme: "light dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" data-theme="sombre" className={`${sans.variable} ${osd.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBoot }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
