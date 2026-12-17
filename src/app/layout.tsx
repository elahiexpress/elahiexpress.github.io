import type { Metadata, Viewport } from "next";
import "@fontsource-variable/sora";
import "@fontsource-variable/manrope";
import "@fontsource-variable/anek-telugu";
import "@fontsource-variable/noto-sans-telugu";
import "./globals.css";
import { asset } from "@/lib/asset";

// Absolute address of the live site (set by the deploy workflow), used for
// share previews: WhatsApp, Facebook and X need absolute image URLs.
const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://elahiexpress.github.io").replace(/\/$/, "");
const SHARE_TITLE = "Elahi Express | Your Parcels. Our Promise. Delivered With Love.";
const SHARE_TEXT =
  "Local, state, national and international courier services from Pulivendula. Carrying the Emotions With Lots of Love.";
const SHARE_IMAGE = {
  url: `${SITE_URL}/og.jpg`,
  width: 1200,
  height: 630,
  alt: "Elahi Express: Your Parcels. Our Promise. Delivered With Love.",
};

export const metadata: Metadata = {
  metadataBase: new URL(`${SITE_URL}/`),
  title: SHARE_TITLE,
  description:
    "Elahi Express Private Limited: reliable local, domestic and international courier services with careful delivery, from your doorstep to destinations around the world.",
  icons: {
    icon: asset("/favicon.png"),
    apple: asset("/brand/apple-touch-icon.png"),
  },
  alternates: { canonical: `${SITE_URL}/` },
  openGraph: {
    title: SHARE_TITLE,
    description: SHARE_TEXT,
    url: `${SITE_URL}/`,
    siteName: "Elahi Express",
    locale: "en_IN",
    type: "website",
    images: [SHARE_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: SHARE_TITLE,
    description: SHARE_TEXT,
    images: [SHARE_IMAGE.url],
  },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-lang="en" suppressHydrationWarning>
      <head>
        {/* Mark JS as available before paint so reveal animations never flash. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "document.documentElement.classList.add('js');try{var l=localStorage.getItem('elahi-lang');if(l==='te'){document.documentElement.dataset.lang='te';document.documentElement.lang='te'}}catch(e){}",
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
