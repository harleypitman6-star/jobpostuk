import { createFileRoute, Link } from "@tanstack/react-router";
import { Images } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/explore")({
  head: () => ({
    meta: [
      { title: "Others' work — JobPost" },
      { name: "description", content: "See finished jobs from local builders and tradespeople." },
      { property: "og:title", content: "Others' work — JobPost" },
      { property: "og:description", content: "See finished jobs from local builders and tradespeople." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Explore,
});

function Explore() {
  return (
    <main className="mx-auto max-w-4xl px-5 pb-20 font-sans">
      <h1 className="py-8 font-display text-4xl tracking-tight md:text-5xl">Look at others' <span className="text-primary">work</span></h1>
      <div className="flex flex-col items-center rounded-xl border-2 border-dashed p-12 text-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-accent text-accent-foreground"><Images className="size-6" /></span>
        <p className="mt-4 font-display text-xl">Coming soon</p>
        <p className="mt-2 max-w-sm text-muted-foreground">Soon you'll be able to browse finished jobs from tradespeople near you.</p>
        <Button className="mt-6" asChild><Link to="/">Post your job</Link></Button>
      </div>
    </main>
  );
}
