import { createFileRoute, Link } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export const Route = createFileRoute("/plans")({
  head: () => ({
    meta: [
      { title: "Plans — JobPost" },
      { name: "description", content: "Pick the JobPost plan that suits your trade business." },
      { property: "og:title", content: "Plans — JobPost" },
      { property: "og:description", content: "Pick the JobPost plan that suits your trade business." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Plans,
});

const plans = [
  { name: "Free", price: "£0", per: "forever", features: ["Short, simple captions", "Facebook & Instagram captions", "Local hashtags"], cta: "Current plan", highlight: false },
  { name: "Pro", price: "£9", per: "per month", features: ["Everything in Free", "Longer, more detailed captions", "Richer job descriptions that sell your work", "More local hashtags"], cta: "Upgrade to Pro", highlight: true },
];

function Plans() {
  return (
    <main className="mx-auto max-w-4xl px-5 pb-20 font-sans">
      <h1 className="py-8 font-display text-4xl tracking-tight md:text-5xl">Upgrade your <span className="text-primary">plan</span></h1>
      <div className="grid gap-6 md:grid-cols-2">
        {plans.map((p) => (
          <div key={p.name} className={`rounded-xl border bg-card p-6 shadow-sm ${p.highlight ? "border-primary ring-2 ring-primary" : ""}`}>
            <h2 className="text-lg font-semibold">{p.name}</h2>
            <p className="mt-2"><span className="font-display text-4xl">{p.price}</span> <span className="text-muted-foreground">{p.per}</span></p>
            <ul className="my-6 space-y-2">
              {p.features.map((f) => <li key={f} className="flex items-center gap-2"><Check className="size-4 text-primary" /> {f}</li>)}
            </ul>
            {p.highlight ? (
              <Button className="w-full font-bold" onClick={() => toast("Payments are coming soon")}>{p.cta}</Button>
            ) : (
              <Button variant="outline" className="w-full" asChild><Link to="/">Keep posting free</Link></Button>
            )}
          </div>
        ))}
      </div>
    </main>
  );
}
