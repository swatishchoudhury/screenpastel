import type { Metadata } from "next";
import { Funnel_Sans, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const funnelSans = Funnel_Sans({
  variable: "--font-funnel-sans",
  subsets: ["latin", "latin-ext"],
  weight: ["300", "400", "500", "600", "700", "800"],
  display: "swap",
});

const siteUrl = "https://screenpastel.swatish.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Screen Pastel: Create Beautiful Screenshots & Device Mockups",
    template: "%s | Screen Pastel",
  },
  description:
    "Create beautiful screenshots and device mockups in your browser. Add iPhone, Pixel, iPad, MacBook, iMac, Apple Watch, macOS, Windows 11, and browser frames, then export PNGs.",
  applicationName: "Screen Pastel",
  authors: [
    {
      name: "Swatish Choudhury",
      url: "https://github.com/swatishchoudhury",
    },
  ],
  creator: "Swatish Choudhury",
  category: "design",
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    type: "website",
    url: "/",
    siteName: "Screen Pastel",
    title: "Screen Pastel: Create Beautiful Screenshots & Device Mockups",
    description:
      "Create beautiful screenshots and device mockups with iPhone, Pixel, iPad, MacBook, iMac, Apple Watch, macOS, Windows 11, and browser frames.",
    images: [
      {
        url: "/og.png",
        width: 1182,
        height: 763,
        alt: "Screen Pastel screenshot and device mockup editor",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Screen Pastel: Create Beautiful Screenshots & Device Mockups",
    description:
      "Create beautiful screenshots and device mockups with iPhone, Pixel, iPad, MacBook, iMac, Apple Watch, macOS, Windows 11, and browser frames.",
    images: ["/og.png"],
  },
};

const softwareApplicationJsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "Screen Pastel",
  url: siteUrl,
  description:
    "A free browser-based screenshot and device mockup editor with iPhone, Pixel, iPad, MacBook, iMac, Apple Watch, macOS, Windows 11, and browser frames, backgrounds, shadows, 3D tilt, and transparent PNG export.",
  applicationCategory: "DesignApplication",
  applicationSubCategory: "Screenshot and device mockup editor",
  operatingSystem: "Web",
  browserRequirements: "Requires JavaScript",
  inLanguage: "en",
  isAccessibleForFree: true,
  image: `${siteUrl}/og.png`,
  screenshot: `${siteUrl}/og.png`,
  featureList: [
    "Screenshot and device mockup editor",
    "iPhone, Pixel, iPad, MacBook, iMac, and Apple Watch frames",
    "macOS, macOS Unified, Windows 11, and browser window frames",
    "Backgrounds, gradients, solid colors, and transparent canvas",
    "Borders, shadows, screen glare, and device finishes",
    "3D tilt, perspective, flip, and rotation",
    "Crop to device aspect ratios",
    "Fit, fill, stretch, zoom, and reposition screenshots",
    "Custom canvas dimensions and independent MacBook lid and keyboard tilt",
    "PNG export and clipboard copy",
    "Undo, redo, and keyboard shortcuts",
  ],
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  sameAs: ["https://github.com/swatishchoudhury/screenpastel"],
  creator: {
    "@type": "Person",
    name: "Swatish Choudhury",
    url: "https://github.com/swatishchoudhury",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistMono.variable} ${funnelSans.variable} antialiased`}
    >
      <body>
        {children}
        <script
          type="application/ld+json"
          // biome-ignore lint/security/noDangerouslySetInnerHtml: static schema.org JSON-LD
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(softwareApplicationJsonLd).replace(
              /</g,
              "\\u003c",
            ),
          }}
        />
      </body>
    </html>
  );
}
