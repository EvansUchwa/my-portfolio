import type { Metadata, Viewport } from "next";
import { Poppins, Syne } from "next/font/google";
import "../styles/index.scss";
import Dock from "@/components/nav/Dock";
import MotionRoot from "@/components/motion/MotionRoot";
import Backdrop from "@/components/Backdrop";
import CustomCursor from "@/components/CustomCursor";
import Footer from "@/uikits/footer";
import { Toaster } from "sonner";
import { GoogleTranslate } from "@/pageComponents/others/googleTranslate";
import { AppLoaderContextProvider } from "@/contexts/loader";
import AppLoader from "@/uikits/loaders";
import ThemeManager from "@/pageComponents/others/themeManager";
import { AppThemeContextProvider } from "@/contexts/theme";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "900"],
  display: "swap",
  variable: "--font-body",
});

const syne = Syne({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  display: "swap",
  variable: "--font-display",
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
  themeColor: "#9C6E5B",
  colorScheme: "light dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <head>
        {/* applique le thème enregistré avant le premier rendu (évite le flash clair → sombre) */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.getItem("edsv-theme")==="dark")document.documentElement.classList.add("dark")}catch(e){}`,
          }}
        />
      </head>
      <body className={`${poppins.className} ${poppins.variable} ${syne.variable}`}>
        <AppThemeContextProvider>
          <Toaster richColors={true} position="top-center" />
          <AppLoaderContextProvider>
            <AppLoader />
            <Backdrop />
            <header className="topbar">
              <a href="#home-banner" className="topbar-logo notranslate" aria-label="Evans Djossouvi, retour en haut" data-ripple>
                ED<span>.</span>
              </a>
              <div className="topbar-actions">
                <GoogleTranslate />
                <ThemeManager />
              </div>
            </header>
            <main className="page">
              {children}
              <Footer />
            </main>
            <Dock />
            <CustomCursor />
            <MotionRoot />
          </AppLoaderContextProvider>
        </AppThemeContextProvider>
      </body>
    </html>
  );
}
