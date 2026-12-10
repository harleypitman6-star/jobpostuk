import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export type SharedJob = {
  id: string;
  imageUrl: string;
  note: string;
  caption: string;
  town: string;
  trade: string;
  createdAt: string;
};

const clean = (s: string) => s.replace(/[%,()*\\.]/g, " ").trim();

export const listSharedJobs = createServerFn({ method: "GET" })
  .inputValidator((d) =>
    z.object({ q: z.string().max(100), trade: z.string().max(80), town: z.string().max(80) }).parse(d),
  )
  .handler(async ({ data }): Promise<SharedJob[]> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    let query = supabaseAdmin
      .from("shared_jobs")
      .select("id, image_url, note, caption, town, trade, created_at")
      .order("created_at", { ascending: false })
      .limit(60);
    const t = clean(data.q);
    if (t) query = query.or(`note.ilike.%${t}%,caption.ilike.%${t}%,trade.ilike.%${t}%,town.ilike.%${t}%`);
    if (clean(data.trade)) query = query.ilike("trade", `%${clean(data.trade)}%`);
    if (clean(data.town)) query = query.ilike("town", `%${clean(data.town)}%`);
    const { data: rows, error } = await query;
    if (error) {
      console.error("listSharedJobs", error);
      throw new Error("Couldn't load shared jobs");
    }
    if (!rows || rows.length === 0) return [];
    const { data: signed } = await supabaseAdmin.storage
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
  });

export const shareJob = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z
      .object({
        imageDataUrl: z.string().regex(/^data:image\/(jpeg|png|webp);base64,/).max(7_000_000),
        note: z.string().trim().min(3).max(1000),
        caption: z.string().trim().min(1).max(3000),
        town: z.string().trim().max(80),
        trade: z.string().trim().max(80),
      })
      .parse(d),
  )
  .handler(async ({ data }): Promise<{ ok: boolean }> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const [meta, b64] = data.imageDataUrl.split(",", 2);
    const type = meta?.match(/^data:(image\/\w+);/)?.[1] ?? "image/jpeg";
    const bytes = Uint8Array.from(atob(b64 ?? ""), (c) => c.charCodeAt(0));
    if (bytes.length > 5_000_000) return { ok: false };
    const path = `${crypto.randomUUID()}.${type.split("/")[1] ?? "jpg"}`;
    const up = await supabaseAdmin.storage.from("job-photos").upload(path, bytes, { contentType: type });
    if (up.error) {
      console.error("shareJob upload", up.error);
      return { ok: false };
    }
    const { error } = await supabaseAdmin.from("shared_jobs").insert({
      image_url: path,
      note: data.note,
      caption: data.caption,
      town: data.town,
      trade: data.trade,
    });
    if (error) {
      console.error("shareJob insert", error);
      await supabaseAdmin.storage.from("job-photos").remove([path]);
      return { ok: false };
    }
    return { ok: true };
  });
