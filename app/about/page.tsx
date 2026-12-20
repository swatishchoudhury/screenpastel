import { Github } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import AboutToc from "@/components/AboutToc";
import { Button } from "@/components/ui/button";

const SITE_NAME = "Screen Pastel";
const SITE_URL = "https://screenpastel.swatish.com";
const GITHUB_URL = "https://github.com/swatishchoudhury/screenpastel";

const PAGE_TITLE = `About ${SITE_NAME}: Screenshot & Device Mockup Editor`;
const SOCIAL_DESCRIPTION =
  "A free browser-based screenshot and device mockup editor with iPhone, Pixel, iPad, MacBook, iMac, Apple Watch, macOS, Windows 11, and browser frames.";

const OG_IMAGE = {
  url: "/og.png",
  width: 1182,
  height: 763,
  alt: "Screen Pastel screenshot and device mockup editor",
};

export const metadata: Metadata = {
  title: "About & Supported Devices",
  description:
    "Learn what Screen Pastel does, which device mockups it supports, and how to create beautiful screenshots with iPhone, Pixel, iPad, MacBook, iMac, Apple Watch, macOS, Windows 11, and browser frames.",
  alternates: { canonical: "/about" },
  openGraph: {
    type: "article",
    url: "/about",
    siteName: SITE_NAME,
    title: PAGE_TITLE,
    description: SOCIAL_DESCRIPTION,
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: PAGE_TITLE,
    description: SOCIAL_DESCRIPTION,
    images: [OG_IMAGE.url],
  },
};

type FrameGroup = {
  label: string;
  items: string[];
  note?: string;
};

const frameGroups: FrameGroup[] = [
  { label: "Phones", items: ["iPhone", "Pixel"] },
  { label: "Tablets", items: ["iPad"] },
  { label: "Laptops", items: ["MacBook"] },
  {
    label: "Desktops",
    items: ["iMac", "macOS", "macOS Unified", "Windows 11"],
  },
  { label: "Wearables", items: ["Apple Watch"] },
  { label: "Web", items: ["Browser"] },
  {
    label: "No frame",
    items: [],
    note: "Plain screenshot with background and shadow",
  },
];

const frameCount = frameGroups.reduce(
  (total, group) => total + (group.items.length || 1),
  0,
);

const features = [
  {
    title: "Backgrounds",
    detail:
      "Solid colors, gradients, your own image, or a transparent canvas for cut-outs.",
  },
  {
    title: "Device frames",
    detail:
      "Choose a finish for any device. Switch iPhone, Pixel, and iPad between portrait and landscape.",
  },
  {
    title: "Window chrome",
    detail:
      "macOS, macOS Unified, Windows 11, and browser frames, in light or dark chrome.",
  },
  {
    title: "Borders and shadows",
    detail:
      "Adjust borders and corners on window frames and unframed images. Device mockups keep their own bezels. Shadows work with every frame.",
  },
  {
    title: "Screen glare",
    detail:
      "Adjust the strength, angle, and position of reflections on a device screen.",
  },
  {
    title: "3D tilt",
    detail:
      "Choose a viewing angle or drag the center handle to tilt the mockup. On MacBook, move the lid or keyboard independently.",
  },
  {
    title: "Crop and framing",
    detail:
      "Crop to the current device or a preset ratio. Use Fit to show the whole image, Fill to zoom and reposition it, or Stretch to match the screen proportions.",
  },
  {
    title: "Export",
    detail:
      "Download a PNG at canvas resolution or copy the result straight to the clipboard.",
  },
];

const steps = [
  {
    title: "Add a screenshot",
    detail:
      "Upload a file, paste from the clipboard, or drop an image onto the canvas.",
  },
  {
    title: "Pick a frame",
    detail:
      "Choose a device or window frame in the Mockup tab. You can switch frames later without re-uploading.",
  },
  {
    title: "Set the scene",
    detail:
      "Set the canvas size in Transform. Choose a background, then adjust padding and shadows.",
  },
  {
    title: "Angle it",
    detail:
      "Tilt on either axis and change perspective, or keep the mockup straight and flat.",
  },
  {
    title: "Export",
    detail:
      "Download a PNG or copy the mockup, then paste it into your document or post.",
  },
];

const faqs = [
  {
    question: "Can I replace a screenshot without starting over?",
    answer:
      "Yes. Choose Replace to keep your frame, background, tilt, and canvas size. The new image starts uncropped. Undo restores the previous screenshot and its crop.",
  },
  {
    question: "How do I change the exported image size?",
    answer:
      "In Transform, choose a canvas preset or enter a width and height in pixels. Export and Copy use those dimensions. The default is 3200 × 2400 pixels. Preview zoom has no effect on the output size.",
  },
  {
    question: "Is Screen Pastel free?",
    answer:
      "Yes. Screen Pastel is free to use and does not require an account. You can upload, edit, copy, and export screenshots directly in your browser.",
  },
  {
    question: "Does Screen Pastel upload my screenshots?",
    answer:
      "No. Screenshots are read and rendered locally in your browser. Screen Pastel does not upload your images to a server for editing or export.",
  },
  {
    question: "Can I export a transparent PNG?",
    answer:
      "Yes. Choose the transparent background option to export a PNG with an alpha channel, which is useful for documentation, presentations, and design handoffs.",
  },
  {
    question: "Why is part of my mockup cut off after resizing?",
    answer:
      "Changing the canvas size keeps the artwork at its current size. Reduce Scale in Transform or drag a corner handle to fit the artwork inside the new edges.",
  },
  {
    question: "Can I change the MacBook opening angle?",
    answer:
      "Yes. Select MacBook in Mockup, choose Lid or Keyboard under Tilt, then set the opening angle from 75° to 130°. Reset restores the original 95° pose.",
  },
  {
    question: "Does Screen Pastel work on mobile?",
    answer:
      "Yes. The editor includes a responsive mobile layout with touch-friendly controls, so you can upload, edit, and export from a phone or tablet.",
  },
];

const sections = [
  { id: "devices", label: "Devices and frames" },
  { id: "features", label: "Features" },
  { id: "how-it-works", label: "How it works" },
  { id: "faq", label: "FAQ" },
] as const;

const absoluteUrl = (path: string) => new URL(path, SITE_URL).toString();

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    {
      "@type": "ListItem",
      position: 1,
      name: SITE_NAME,
      item: absoluteUrl("/"),
    },
    {
      "@type": "ListItem",
      position: 2,
      name: "About",
      item: absoluteUrl("/about"),
    },
  ],
};

const sectionClass = "scroll-mt-24 mt-12 sm:mt-14";
const h2Class = "text-base font-semibold tracking-tight sm:text-lg";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-background focus:px-3 focus:py-2 focus:text-sm focus:shadow focus:ring-2 focus:ring-ring"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-20 border-b border-border/50 bg-background/80 backdrop-blur-md">
        <div className="flex items-center justify-between px-3 py-2 sm:px-6">
          <Link
            href="/"
            aria-label={`${SITE_NAME} home`}
            className="flex items-center gap-2 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            {/* biome-ignore lint/performance/noImgElement: static favicon, matches the editor header */}
            <img
              src="/favicon.ico"
              alt=""
              width={24}
              height={24}
              className="h-5 w-5 sm:h-6 sm:w-6"
            />
            <span className="flex flex-col text-[10px] font-bold uppercase leading-none tracking-wider sm:text-[11px]">
              <span>Screen</span>
              <span className="text-primary">Pastel</span>
            </span>
          </Link>

          <div className="flex items-center gap-0.5 sm:gap-2">
            <Button
              variant="ghost"
              asChild
              className="px-1 text-muted-foreground hover:bg-accent hover:text-foreground sm:px-2"
            >
              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${SITE_NAME} on GitHub (opens in a new tab)`}
              >
                <Github aria-hidden="true" />
                <span className="hidden sm:inline">GitHub</span>
              </a>
            </Button>
            <div
              className="mx-0.5 h-4 w-px bg-border sm:mx-1"
              aria-hidden="true"
            />
            <Button asChild>
              <Link href="/">Open editor</Link>
            </Button>
          </div>
        </div>
      </header>

      <main id="main" className="mx-auto max-w-5xl px-5 sm:px-6">
        <div className="grid gap-12 py-12 sm:py-16 lg:grid-cols-[160px_minmax(0,1fr)] lg:gap-14 lg:py-20">
          <aside className="hidden lg:block">
            <AboutToc sections={sections} />
          </aside>

          <article className="mx-auto w-full min-w-0 max-w-2xl lg:mx-0">
            <h1 className="text-balance text-2xl font-semibold leading-tight tracking-tight sm:text-3xl">
              Create beautiful screenshots and device mockups
            </h1>
            <p className="mt-4 text-sm leading-7 text-muted-foreground sm:text-[15px]">
              Screen Pastel turns a plain screenshot into something you can
              present. Drop it into a phone, tablet, laptop, or window frame,
              set a background, then tune the lighting and angle before you
              export. It is free, needs no account, and renders entirely in your
              browser.
            </p>

            <section
              id="devices"
              aria-labelledby="devices-heading"
              className={sectionClass}
            >
              <h2 id="devices-heading" className={h2Class}>
                Device and window frames
              </h2>
              <p className="mt-2 text-sm leading-7 text-muted-foreground">
                {frameCount} options cover the devices and interfaces people
                usually show in product screenshots, including a no-frame
                export.
              </p>
              <dl className="mt-5 border-t border-border/60">
                {frameGroups.map((group) => (
                  <div
                    key={group.label}
                    className="grid gap-0.5 border-b border-border/60 py-3 sm:grid-cols-[120px_minmax(0,1fr)] sm:gap-4"
                  >
                    <dt className="text-xs text-muted-foreground">
                      {group.label}
                    </dt>
                    <dd className="text-sm">
                      {group.note ?? group.items.join(", ")}
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="mt-3 text-xs leading-6 text-muted-foreground">
                Switching frames keeps your screenshot. You can also remove the
                screenshot and keep the mockup ready for another image.
              </p>
            </section>

            <section
              id="features"
              aria-labelledby="features-heading"
              className={sectionClass}
            >
              <h2 id="features-heading" className={h2Class}>
                What you can do
              </h2>
              <ul className="mt-5 grid gap-x-10 gap-y-6 sm:grid-cols-2">
                {features.map((feature) => (
                  <li key={feature.title}>
                    <h3 className="text-sm font-medium text-foreground">
                      {feature.title}
                    </h3>
                    <p className="mt-1 text-sm leading-6 text-muted-foreground">
                      {feature.detail}
                    </p>
                  </li>
                ))}
              </ul>
            </section>

            <section
              id="how-it-works"
              aria-labelledby="how-heading"
              className={sectionClass}
            >
              <h2 id="how-heading" className={h2Class}>
                How it works
              </h2>
              <ol className="mt-5 border-t border-border/60">
                {steps.map((step, index) => (
                  <li
                    key={step.title}
                    className="flex gap-4 border-b border-border/60 py-4"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-0.5 w-5 shrink-0 font-mono text-xs text-muted-foreground"
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <h3 className="text-sm font-medium text-foreground">
                        {step.title}
                      </h3>
                      <p className="mt-1 text-sm leading-6 text-muted-foreground">
                        {step.detail}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>

            <section
              id="faq"
              aria-labelledby="faq-heading"
              className={sectionClass}
            >
              <h2 id="faq-heading" className={h2Class}>
                Frequently asked questions
              </h2>
              <dl className="mt-5 border-t border-border/60">
                {faqs.map((faq) => (
                  <div
                    key={faq.question}
                    className="border-b border-border/60 py-4"
                  >
                    <dt className="text-sm font-medium text-foreground">
                      {faq.question}
                    </dt>
                    <dd className="mt-1.5 text-sm leading-6 text-muted-foreground">
                      {faq.answer}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>

            <div className="mt-14 border-t border-border/60 pt-6 sm:mt-16">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground">
                    Ready to try it?
                  </p>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">
                    Drop in a screenshot and export a mockup in a few clicks.
                  </p>
                </div>
                <Button asChild>
                  <Link href="/">Open editor</Link>
                </Button>
              </div>
            </div>
          </article>
        </div>
      </main>

      <footer className="mt-8 border-t border-border/50">
        <div className="flex flex-col gap-2 px-5 py-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <span>
            {SITE_NAME} is a free screenshot and device mockup editor.
          </span>
          <nav aria-label="Footer" className="flex items-center gap-4">
            <Link href="/" className="transition-colors hover:text-foreground">
              Editor
            </Link>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-foreground"
            >
              GitHub
            </a>
          </nav>
        </div>
      </footer>

      <script
        type="application/ld+json"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: static schema.org JSON-LD
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, "\\u003c"),
        }}
      />
    </div>
  );
}
