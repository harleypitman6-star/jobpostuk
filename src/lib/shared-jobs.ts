import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type SharedJob = {
  id: string;
  imageUrl: string;
  note: string;
  caption: string;
  town: string;
  trade: string;
  createdAt: string;
};

const clean = (s: string) => s.replace(/[%,()*\\]/g, " ").trim();

export const sharedJobsQuery = (q: string, trade: string, town: string) =>
  queryOptions({
    queryKey: ["shared-jobs", q, trade, town],
    queryFn: async (): Promise<SharedJob[]> => {
      let query = supabase
        .from("shared_jobs")
        .select("id, image_url, note, caption, town, trade, created_at")
        .order("created_at", { ascending: false })
        .limit(60);
      const t = clean(q);
      if (t) query = query.or(`note.ilike.%${t}%,caption.ilike.%${t}%,trade.ilike.%${t}%,town.ilike.%${t}%`);
      if (clean(trade)) query = query.ilike("trade", `%${clean(trade)}%`);
      if (clean(town)) query = query.ilike("town", `%${clean(town)}%`);
      const { data, error } = await query;
      if (error) throw new Error("Couldn't load shared jobs");
      const rows = data ?? [];
      if (rows.length === 0) return [];
      const { data: signed } = await supabase.storage
        .from("job-photos")
        .createSignedUrls(rows.map((r) => r.image_url), 60 * 60);
      return rows.map((r, i) => ({
        id: r.id,
        imageUrl: signed?.[i]?.signedUrl ?? "",
        note: r.note,
        caption: r.caption,
        town: r.town,
        trade: r.trade,
        createdAt: r.created_at,
      }));
    },
  });

export async function shareJob(input: { imageDataUrl: string; note: string; caption: string; town: string; trade: string }) {
  const blob = await (await fetch(input.imageDataUrl)).blob();
  const path = `${crypto.randomUUID()}.jpg`;
  const up = await supabase.storage.from("job-photos").upload(path, blob, { contentType: "image/jpeg" });
  if (up.error) throw new Error("Upload failed");
  const { error } = await supabase.from("shared_jobs").insert({
    image_url: path,
    note: input.note.slice(0, 1000),
    caption: input.caption.slice(0, 3000),
    town: input.town.slice(0, 80),
    trade: input.trade.slice(0, 80),
  });
  if (error) throw new Error("Couldn't share job");
}
