import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { Geist, Geist_Mono } from "next/font/google";
import { ToastProvider } from "@/components/ui/toast";
import { MARKETING_ORIGIN } from "@/lib/routing";
import "./globals.css";
import "./interface.css";

const sans = Geist({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const mono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

const description =
  "SP Nodex builds Bitcoin and digital payment solutions, connecting people and businesses to simpler, faster and more accessible financial services.";

export const metadata: Metadata = {
  metadataBase: new URL(MARKETING_ORIGIN),
  title: {
    default: "SP Nodex | Bitcoin & Digital Payment Solutions",
    template: "%s | SP Nodex",
  },
  description,
  keywords: [
    "SP Nodex",
    "Bitcoin Tanzania",
    "Bitcoin payments",
    "Lightning Network",
    "digital payments",
    "financial technology",
    "M-Pesa",
  ],
  authors: [{ name: "SP Nodex" }],
  applicationName: "SP Nodex",
  openGraph: {
    type: "website",
    siteName: "SP Nodex",
    title: "SP Nodex | Bitcoin & Digital Payments",
    description: "Building simpler Bitcoin and digital payment solutions.",
    images: [
      {
        url: "/assets/og.png",
        width: 1200,
        height: 630,
        alt: "SP Nodex: Spend Bitcoin. Get things done.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "SP Nodex | Bitcoin & Digital Payments",
    description: "Building simpler Bitcoin and digital payment solutions.",
    images: ["/assets/og.png"],
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon.svg", type: "image/svg+xml" },
    ],
    apple: "/apple-touch-icon.png",
  },
  manifest: "/site.webmanifest",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0b0c0e" },
    { media: "(prefers-color-scheme: light)", color: "#f2f2ee" },
  ],
};

const themeScript = `try{var m=localStorage.getItem("spnodex-theme")||"system";document.documentElement.dataset.theme=m==="light"||m==="dark"?m:(matchMedia("(prefers-color-scheme:light)").matches?"light":"dark")}catch(e){document.documentElement.dataset.theme="dark"}`;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Reading request headers opts document routes into per-request rendering.
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        <script nonce={nonce} dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className={`${sans.variable} ${mono.variable}`} suppressHydrationWarning>
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
