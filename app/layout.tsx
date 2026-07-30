import type { Metadata, Viewport } from "next";
import { Poppins } from "next/font/google";
import "../styles/index.scss";
import "../styles/slick.min.css";
import { AsideNav } from "@/uikits/Nav";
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
    <html lang="fr">
      <body className={poppins.className}>
        <AppThemeContextProvider>
          <Toaster richColors={true} />
          <AppLoaderContextProvider>
            <AppLoader />
            <GoogleTranslate />
            <div className="container">
              <AsideNav />
              <div className="containerVisible">
                {children}
                <Footer />
              </div>
            </div>
            <div className="customCursor" aria-hidden="true" />
            <ThemeManager />
          </AppLoaderContextProvider>
        </AppThemeContextProvider>
      </body>
    </html>
  );
}
