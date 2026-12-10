import { createFileRoute, Link, type ErrorComponentProps, useRouter } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { z } from "zod";
import { Images, MapPin, Search, Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { sharedJobsQuery } from "@/lib/shared-jobs";

const searchSchema = z.object({
  q: z.string().default("").catch(""),
  trade: z.string().default("").catch(""),
  town: z.string().default("").catch(""),
});

export const Route = createFileRoute("/explore")({
  validateSearch: searchSchema,
  loaderDeps: ({ search }) => ({ q: search.q, trade: search.trade, town: search.town }),
  loader: ({ context, deps }) => context.queryClient.ensureQueryData(sharedJobsQuery(deps.q, deps.trade, deps.town)),
  head: () => ({
    meta: [
      { title: "Others' work — JobPost" },
      { name: "description", content: "Search finished jobs from local builders and tradespeople by trade and town." },
      { property: "og:title", content: "Others' work — JobPost" },
      { property: "og:description", content: "Search finished jobs from local builders and tradespeople." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Explore,
  errorComponent: ExploreError,
  notFoundComponent: () => <p className="p-10 text-center">Not found</p>,
});

const TRADES = ["Builder", "Plumber", "Electrician", "Roofer", "Carpenter", "Plasterer", "Landscaper", "Painter", "Tiler"];

function useDebounced(value: string, ms = 350) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

function Explore() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data: jobs } = useSuspenseQuery(sharedJobsQuery(search.q, search.trade, search.town));
  const [q, setQ] = useState(search.q);
  const [town, setTown] = useState(search.town);
  const dq = useDebounced(q);
  const dTown = useDebounced(town);

  useEffect(() => {
    if (dq !== search.q || dTown !== search.town)
      navigate({ to: ".", search: (prev) => ({ ...prev, q: dq, town: dTown }), replace: true });
  }, [dq, dTown, search.q, search.town, navigate]);

  const setTrade = (t: string) => navigate({ to: ".", search: (prev) => ({ ...prev, trade: prev.trade === t ? "" : t }) });
  const hasFilters = !!(search.q || search.trade || search.town);

  return (
    <main className="mx-auto max-w-6xl px-5 pb-20 font-sans">
      <h1 className="py-8 font-display text-4xl tracking-tight md:text-5xl">
        Look at others' <span className="text-primary">work</span>
      </h1>

      <div className="grid gap-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input aria-label="Search jobs" className="h-11 pl-9" placeholder="Search e.g. kitchen, decking, rewire…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div className="relative">
          <MapPin className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input aria-label="Town or area" className="h-11 pl-9" placeholder="Town or area" value={town} onChange={(e) => setTown(e.target.value)} />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {TRADES.map((t) => {
          const active = search.trade.toLowerCase() === t.toLowerCase();
          return (
            <button
              key={t}
              type="button"
              aria-pressed={active}
              onClick={() => setTrade(t)}
              className={`rounded-full border px-3 py-1.5 text-sm font-medium transition-all cursor-pointer hover:-translate-y-0.5 hover:shadow active:scale-95 ${active ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:border-primary hover:text-primary"}`}
            >
              {t}
            </button>
          );
        })}
        {hasFilters && (
          <button
            type="button"
            className="cursor-pointer px-3 py-1.5 text-sm text-muted-foreground underline transition-colors hover:text-foreground"
            onClick={() => { setQ(""); setTown(""); navigate({ to: ".", search: { q: "", trade: "", town: "" } }); }}
          >
            Clear filters
          </button>
        )}
      </div>

      {jobs.length === 0 ? (
        <div className="mt-8 flex flex-col items-center rounded-xl border-2 border-dashed p-12 text-center">
          <span className="flex size-14 items-center justify-center rounded-full bg-accent text-accent-foreground"><Images className="size-6" /></span>
          <p className="mt-4 font-display text-xl">{hasFilters ? "No jobs match that" : "No shared jobs yet"}</p>
          <p className="mt-2 max-w-sm text-muted-foreground">{hasFilters ? "Try a different word, trade or town." : "Write your captions, then hit “Share to gallery” to be the first."}</p>
          <Button className="mt-6 transition-all hover:scale-[1.02] hover:shadow-lg hover:shadow-primary/30 active:scale-95" asChild><Link to="/">Post your job</Link></Button>
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {jobs.map((j) => (
            <article key={j.id} className="group overflow-hidden rounded-xl border bg-card shadow-sm transition-all hover:-translate-y-1 hover:border-primary hover:shadow-xl hover:shadow-primary/20">
              {j.imageUrl && <img src={j.imageUrl} alt={j.note} loading="lazy" className="aspect-[4/3] w-full object-cover transition-transform duration-300 group-hover:scale-105" />}
              <div className="space-y-2 p-4">
                <div className="flex flex-wrap gap-2 text-xs">
                  {j.trade && <span className="flex items-center gap-1 rounded-full bg-accent px-2 py-0.5 text-accent-foreground"><Wrench className="size-3" />{j.trade}</span>}
                  {j.town && <span className="flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-muted-foreground"><MapPin className="size-3" />{j.town}</span>}
                </div>
                <p className="line-clamp-4 text-sm leading-relaxed">{j.caption}</p>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}

function ExploreError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div className="p-10 text-center">
      <p>Couldn't load shared jobs.</p>
      <Button className="mt-4" onClick={() => { router.invalidate(); reset(); }}>Try again</Button>
    </div>
  );
}
