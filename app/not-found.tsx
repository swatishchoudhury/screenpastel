import { ArrowLeft, MousePointer2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <header className="border-b border-border/50 px-3 py-3.5 sm:px-6">
        <Link
          href="/"
          className="flex w-fit items-center gap-2"
          aria-label="Screen Pastel home"
        >
          <Image src="/favicon.ico" alt="" width={24} height={24} unoptimized />
          <span className="flex flex-col text-[11px] font-bold uppercase leading-none tracking-wider">
            <span>Screen</span>
            <span>Pastel</span>
          </span>
        </Link>
      </header>
      <main className="grid flex-1 place-items-center px-6 py-12 text-center">
        <div className="w-full max-w-sm">
          <div
            aria-hidden="true"
            className="relative mx-auto mb-12 w-11/12 -rotate-3 rounded-2xl border border-black/10 bg-white p-1.5 shadow-[0_18px_38px_-12px_#53517955,0_4px_12px_#43437414]"
          >
            <div className="flex gap-1.5 px-2 pb-2.5 pt-1">
              <span className="size-2.5 rounded-full bg-[#ff6059]" />
              <span className="size-2.5 rounded-full bg-[#ffbd44]" />
              <span className="size-2.5 rounded-full bg-[#28c840]" />
            </div>
            <div
              className="grid aspect-[1.85] place-items-center rounded-[10px]"
              style={{
                background:
                  "radial-gradient(ellipse at top left, #a1f0e4, transparent 70%), radial-gradient(ellipse at bottom right, #ffcebf, transparent 70%), linear-gradient(135deg, #b9d8fc, #e6d4ff 55%, #ffd7ed)",
              }}
            >
              <div className="relative border border-blue-500 px-3 pb-1 text-[clamp(3rem,18vw,5.5rem)] leading-none font-bold tracking-tighter text-slate-900">
                404
                {[
                  "-top-1 -left-1",
                  "-top-1 -right-1",
                  "-bottom-1 -left-1",
                  "-bottom-1 -right-1",
                ].map((corner) => (
                  <span
                    key={corner}
                    className={`absolute size-2 border border-blue-500 bg-white ${corner}`}
                  />
                ))}
                <MousePointer2
                  className="absolute -right-7 -bottom-7 size-8 fill-blue-600 text-white drop-shadow-md"
                  strokeWidth={1.5}
                />
              </div>
            </div>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            <span className="sr-only">404 </span>
            Page not found
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Looks like this page got cropped out.
          </p>
          <Button asChild className="mt-6">
            <Link href="/">
              <ArrowLeft />
              Back to editor
            </Link>
          </Button>
        </div>
      </main>
    </div>
  );
}
