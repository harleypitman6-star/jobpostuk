import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Check, Crown } from "lucide-react";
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
  {
    name: "Free",
    price: "£0",
    per: "forever",
    features: ["Short, simple captions", "Facebook & Instagram captions", "Local hashtags"],
    cta: "Keep posting free",
    highlight: false,
    paid: false,
  },
  {
    name: "Pro",
    price: "£9",
    per: "per month",
    features: [
      "Everything in Free",
      "Longer, more detailed captions",
      "Richer job descriptions that sell your work",
      "More local hashtags",
    ],
    cta: "Upgrade to Pro",
    highlight: true,
    paid: true,
  },
  {
    name: "Business",
    price: "£24",
    per: "per month",
    features: [
      "Everything in Pro",
      "Captions for the whole team",
      "Your company name and phone number in every post",
      "Longest, most detailed captions",
    ],
    cta: "Upgrade to Business",
    highlight: false,
    paid: true,
  },
];

function Plans() {
  const navigate = useNavigate();

  const choose = (p: (typeof plans)[number]) => {
    if (p.paid) toast("Payments are coming soon");
    else navigate({ to: "/" });
  };

  return (
    <main className="mx-auto max-w-6xl px-5 pb-20 font-sans">
      <h1 className="pt-8 pb-2 font-display text-4xl tracking-tight md:text-5xl">
        Upgrade your <span className="text-primary">plan</span>
      </h1>
      <p className="pb-10 text-muted-foreground">Tap any card to choose it.</p>
      <div className="grid gap-6 md:grid-cols-3">
        {plans.map((p) => (
          <div
            key={p.name}
            role="button"
            tabIndex={0}
            onClick={() => choose(p)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                choose(p);
              }
            }}
            className={`group relative flex cursor-pointer flex-col rounded-2xl border-2 border-primary/30 bg-card p-7 shadow-sm transition-all duration-200 hover:-translate-y-1.5 hover:border-primary hover:shadow-xl hover:shadow-primary/20 hover:ring-1 hover:ring-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary active:translate-y-0 active:scale-[0.99] ${
              p.highlight ? "border-primary ring-4 ring-primary/40 md:scale-105" : ""
            }`}
          >
            {p.highlight && (
              <span className="absolute -top-3 left-6 inline-flex items-center gap-1 rounded-full bg-primary px-3 py-1 text-xs font-bold uppercase tracking-wide text-primary-foreground shadow">
                <Crown className="size-3.5" /> Most popular
              </span>
            )}
            <h2 className="text-lg font-semibold">{p.name}</h2>
            <p className="mt-2">
              <span className="font-display text-4xl transition-colors group-hover:text-primary">
                {p.price}
              </span>{" "}
              <span className="text-muted-foreground">{p.per}</span>
            </p>
            <ul className="my-6 space-y-2">
              {p.features.map((f) => (
                <li key={f} className="flex items-start gap-2">
                  <Check className="mt-0.5 size-4 shrink-0 text-primary" /> {f}
                </li>
              ))}
            </ul>
            <div className="mt-auto">
              {p.paid ? (
                <Button
                                    className="h-12 w-full text-base font-bold shadow-lg shadow-primary/30 transition-all group-hover:scale-[1.03]"
                  onClick={(e) => {
                    e.stopPropagation();
                    toast("Payments are coming soon");
                  }}
                >
                  {p.cta} <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" />
                </Button>
              ) : (
                <Button
                  variant="outline"
                  className="h-12 w-full border-2 border-primary text-base font-bold text-primary transition-all group-hover:scale-[1.03] group-hover:bg-primary group-hover:text-primary-foreground"
                  asChild
                >
                  <Link to="/">{p.cta} <ArrowRight className="size-5" /></Link>
                </Button>
              )}
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
