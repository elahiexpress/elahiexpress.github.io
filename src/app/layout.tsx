import type { Metadata, Viewport } from "next";
import "@fontsource-variable/sora";
import "@fontsource-variable/manrope";
import "@fontsource-variable/anek-telugu";
import "@fontsource-variable/noto-sans-telugu";
import "./globals.css";
import { asset } from "@/lib/asset";

export const metadata: Metadata = {
  title: "Elahi Express | Your Parcels. Our Promise. Delivered With Love.",
  description:
    "Elahi Express Private Limited: reliable local, domestic and international courier services with careful delivery, from your doorstep to destinations around the world.",
  icons: {
    icon: asset("/favicon.png"),
    apple: asset("/brand/apple-touch-icon.png"),
  },
  openGraph: {
    title: "Elahi Express",
    description: "Your Parcels. Our Promise. Delivered With Love.",
    type: "website",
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
