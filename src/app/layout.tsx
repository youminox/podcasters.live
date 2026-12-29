import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";
import {
  ADSENSE_CLIENT,
  DEFAULT_OG_IMAGE,
  SITE_NAME,
  SITE_TAGLINE,
  SITE_URL,
} from "@/lib/site";
import {
  AD_BLOCKING_ERROR_PROTECTION_SCRIPT,
  FUNDING_CHOICES_SIGNAL_SCRIPT,
  FUNDING_CHOICES_SRC,
} from "@/lib/adsense-recovery";
import ClientEffects from "@/components/ClientEffects";
import ChatWidgetLoader from "@/components/ChatWidgetLoader";
import AmazonClickTracker from "./AmazonClickTracker";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

const DEFAULT_OG_URL = `${SITE_URL}${DEFAULT_OG_IMAGE}`;
const DEFAULT_DESC =
  "Guías técnicas de ingeniería de audio, comparativas reales de micrófonos dinámicos y de condensador XLR/USB, interfaces, consolas multipista, acústica y video podcast.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} — ${SITE_TAGLINE}`,
    template: `%s | ${SITE_NAME}`,
  },
  description: DEFAULT_DESC,
  alternates: { canonical: `${SITE_URL}/` },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "es_ES",
    url: `${SITE_URL}/`,
    siteName: SITE_NAME,
    title: `${SITE_NAME} — ${SITE_TAGLINE}`,
    description:
      "Análisis reales y guías técnicas de micrófonos para podcast, interfaces XLR, consolas, auriculares cerrados, tratamiento acústico y live streaming.",
    images: [
      {
        url: DEFAULT_OG_URL,
        width: 1200,
        height: 675,
        alt: `${SITE_NAME} — ${SITE_TAGLINE}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} — ${SITE_TAGLINE}`,
    description: DEFAULT_DESC,
    images: [DEFAULT_OG_URL],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${inter.variable} ${outfit.variable}`}>
      <head>
        <meta name="google-adsense-account" content={ADSENSE_CLIENT} />
        <link rel="preconnect" href="https://pagead2.googlesyndication.com" crossOrigin="anonymous" />
        <link
          rel="preconnect"
          href="https://fundingchoicesmessages.google.com"
          crossOrigin="anonymous"
        />
        <script
          async
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
          crossOrigin="anonymous"
        />
        <script async src={FUNDING_CHOICES_SRC} />
        <script dangerouslySetInnerHTML={{ __html: FUNDING_CHOICES_SIGNAL_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: AD_BLOCKING_ERROR_PROTECTION_SCRIPT }} />
      </head>
      <body className="antialiased">
        {children}
        <ClientEffects />
        <ChatWidgetLoader />
              <AmazonClickTracker />
      </body>
    </html>
  );
}
