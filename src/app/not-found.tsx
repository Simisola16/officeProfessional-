import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F7F9FC] px-4 py-20 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-[#DCE4EE] bg-white text-[#0078D4] shadow-xs">
        <Compass className="h-6 w-6" />
      </div>
      <p className="mt-5 font-mono text-xs font-semibold uppercase tracking-widest text-[#0078D4]">
        404 — Page Not Found
      </p>
      <h1 className="mt-2 font-display text-3xl font-bold text-[#0B1F3A] sm:text-4xl">
        We couldn&apos;t locate that page
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-[#516275]">
        The page may have moved or the URL may be incorrect. Return to our
        homepage or explore available Microsoft 365 plans.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Button asChild>
          <Link href="/">
            <ArrowLeft className="h-4 w-4" />
            Back to Homepage
          </Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href="/microsoft-365">Browse Microsoft 365 Plans</Link>
        </Button>
      </div>
    </div>
  );
}
