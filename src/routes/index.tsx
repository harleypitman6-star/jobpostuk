import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { Camera, Check, Copy, Share2, Facebook, Instagram, Loader2, RefreshCw, Hash } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { generateCaptions, type CaptionResult } from "@/lib/caption.functions";
import { shareJob } from "@/lib/shared-jobs.functions";
import { Link } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "JobPost — Instant captions for builders & tradespeople" },
      { name: "description", content: "Snap a finished job, add a quick note, and get a ready-to-post Facebook and Instagram caption with local hashtags." },
      { property: "og:title", content: "JobPost — Instant captions for builders & tradespeople" },
      { property: "og:description", content: "Photo + quick note in, ready-to-post Facebook and Instagram captions out." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function resizeImage(file: File, max = 1280): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * scale);
      c.height = Math.round(img.height * scale);
      const ctx = c.getContext("2d");
      if (!ctx) return reject(new Error("no canvas"));
      ctx.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL("image/jpeg", 0.85));
    };
    img.onerror = () => reject(new Error("Couldn't read that image"));
    img.src = url;
  });
}

function CopyButton({ text, label }: { text: string; label: string }) {
  const [done, setDone] = useState(false);
  return (
    <Button
      size="sm"
      variant={done ? "secondary" : "default"}
      onClick={async () => {
        await navigator.clipboard.writeText(text);
        setDone(true);
        toast.success(`${label} copied`);
        setTimeout(() => setDone(false), 1800);
      }}
    >
      {done ? <Check /> : <Copy />} {done ? "Copied" : `Copy ${label}`}
    </Button>
  );
}

function Index() {
  const fileRef = useRef<HTMLInputElement>(null);
  const [image, setImage] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [town, setTown] = useState("");
  const [trade, setTrade] = useState("");
  const [result, setResult] = useState<Extract<CaptionResult, { ok: true }> | null>(null);
  const gen = useServerFn(generateCaptions);
  const mutation = useMutation({
    mutationFn: gen,
    onSuccess: (r) => { if (r.ok) { setResult(r); setShared(false); } else toast.error(r.error); },
    onError: () => toast.error("Something went wrong. Please try again."),
  });

  const onFile = async (f: File | undefined) => {
    if (!f) return;
    try {
      setImage(await resizeImage(f));
      setResult(null);
    } catch {
      toast.error("Couldn't read that image. Try a JPG or PNG.");
    }
  };

  const [shared, setShared] = useState(false);
  const shareFn = useServerFn(shareJob);
  const share = useMutation({
    mutationFn: shareFn,
    onSuccess: (r) => { if (r.ok) { setShared(true); toast.success("Shared to the gallery"); } else toast.error("Couldn't share that job. Please try again."); },
    onError: () => toast.error("Couldn't share that job. Please try again."),
  });

  const canSubmit = !!image && note.trim().length >= 3 && !mutation.isPending;
  const submit = () => image && mutation.mutate({ data: { imageDataUrl: image, note, town, trade } });
  const tags = result?.hashtags.join(" ") ?? "";

  return (
    <div className="min-h-screen font-sans">

      <main className="mx-auto max-w-6xl px-5 pb-20">
        <section className="py-8 md:py-12">
          <h1 className="font-display text-4xl leading-[1.05] tracking-tight md:text-6xl">
            Finished the job?<br />
            <span className="text-primary">Post it in 30 seconds.</span>
          </h1>
          <p className="mt-4 max-w-xl text-lg text-muted-foreground">
            Upload a photo, jot down what you did, and get a ready-to-post Facebook and Instagram caption with local hashtags.
          </p>
        </section>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-5 rounded-xl border bg-card p-5 shadow-sm md:p-6">
            <div>
              <Label className="mb-2 block font-semibold">1. Photo of the finished job</Label>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" aria-label="Job photo" onChange={(e) => onFile(e.target.files?.[0])} />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => { e.preventDefault(); onFile(e.dataTransfer.files[0]); }}
                className="group relative flex aspect-[4/3] w-full cursor-pointer items-center justify-center overflow-hidden rounded-lg border-2 border-dashed border-border bg-muted transition-all hover:-translate-y-0.5 hover:border-primary hover:shadow-lg hover:shadow-primary/20 active:scale-[0.99]"
              >
                {image ? (
                  <>
                    <img src={image} alt="Uploaded job" className="h-full w-full object-cover" />
                    <span className="absolute bottom-3 right-3 rounded-md bg-secondary px-3 py-1.5 text-xs font-semibold text-secondary-foreground">Change photo</span>
                  </>
                ) : (
                  <span className="flex flex-col items-center gap-2 text-muted-foreground">
                    <span className="flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform group-hover:scale-110"><Camera className="size-6" /></span>
                    <span className="font-semibold text-foreground transition-colors group-hover:text-primary">Tap to add a photo</span>
                    <span className="text-sm">or drag one in</span>
                  </span>
                )}
              </button>
            </div>

            <div>
              <Label htmlFor="note" className="mb-2 block font-semibold">2. What did you do?</Label>
              <Textarea id="note" rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. New oak kitchen fitted, quartz worktops, tiled splashback. Took 5 days." />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="town" className="mb-2 block font-semibold">Town or area</Label>
                <Input id="town" value={town} onChange={(e) => setTown(e.target.value)} placeholder="e.g. Leeds" />
              </div>
              <div>
                <Label htmlFor="trade" className="mb-2 block font-semibold">Your trade</Label>
                <Input id="trade" value={trade} onChange={(e) => setTrade(e.target.value)} placeholder="e.g. Kitchen fitter" />
              </div>
            </div>

            <Button size="lg" className="h-12 w-full text-base font-bold transition-all hover:scale-[1.01] hover:shadow-lg hover:shadow-primary/30 active:scale-[0.99]" disabled={!canSubmit} onClick={submit}>
              {mutation.isPending ? <><Loader2 className="animate-spin" /> Writing your captions…</> : result ? <><RefreshCw /> Write new versions</> : "Write my captions"}
            </Button>
          </div>

          <div className="space-y-5">
            {!result && !mutation.isPending && (
              <div className="flex h-full min-h-64 flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 text-center text-muted-foreground">
                <p className="font-display text-xl text-foreground">Your captions land here</p>
                <p className="mt-2 max-w-xs text-sm">Add a photo and a quick note, then hit the button.</p>
              </div>
            )}
            {mutation.isPending && !result && (
              <div className="space-y-5">
                {[0, 1].map((i) => <div key={i} className="h-48 animate-pulse rounded-xl bg-muted" />)}
              </div>
            )}
            {result && (
              <>
                <CaptionCard icon={<Facebook className="size-5" />} title="Facebook" text={result.facebook} copyText={`${result.facebook}\n\n${tags}`} />
                <CaptionCard icon={<Instagram className="size-5" />} title="Instagram" text={result.instagram} copyText={`${result.instagram}\n.\n.\n${tags}`} />
                <div className="rounded-xl border bg-card p-5 shadow-sm">
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <h2 className="flex items-center gap-2 font-semibold"><Hash className="size-5 text-primary" /> Local hashtags</h2>
                    <CopyButton text={tags} label="hashtags" />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {result.hashtags.map((h) => <span key={h} className="cursor-pointer rounded-full bg-accent px-3 py-1 text-sm font-medium text-accent-foreground transition-colors hover:bg-primary hover:text-primary-foreground" onClick={async () => { await navigator.clipboard.writeText(h); toast.success(`${h} copied`); }}>{h}</span>)}
                  </div>
                </div>
                <div className="rounded-xl border bg-card p-5 shadow-sm">
                  <h2 className="font-semibold">Show it off to other trades</h2>
                  <p className="mt-1 text-sm text-muted-foreground">Add this photo and caption to the public gallery so others can find your work.</p>
                  {shared ? (
                    <Button variant="outline" className="mt-4 transition-all hover:scale-[1.01] hover:border-primary hover:text-primary active:scale-95" asChild><Link to="/explore">See it in the gallery</Link></Button>
                  ) : (
                    <Button className="mt-4 transition-all hover:scale-[1.01] hover:shadow-lg hover:shadow-primary/30 active:scale-95" disabled={share.isPending || !image} onClick={() => image && share.mutate({ data: { imageDataUrl: image, note, caption: result.facebook, town, trade } })}>
                      {share.isPending ? <Loader2 className="animate-spin" /> : <Share2 />} Share to gallery
                    </Button>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

function CaptionCard({ icon, title, text, copyText }: { icon: ReactNode; title: string; text: string; copyText: string }) {
  return (
    <div className="rounded-xl border bg-card p-5 shadow-sm transition-colors hover:border-primary/60">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 font-semibold"><span className="text-primary">{icon}</span> {title}</h2>
        <CopyButton text={copyText} label={title} />
      </div>
      <p className="whitespace-pre-wrap leading-relaxed">{text}</p>
      <p className="mt-3 text-xs text-muted-foreground">Copy includes the hashtags.</p>
    </div>
  );
}
