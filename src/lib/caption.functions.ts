import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { streamResponse, GatewayError } from "@lovable.dev/ai-gateway";

const InputSchema = z.object({
  imageDataUrl: z.string().startsWith("data:image/").max(8_000_000),
  note: z.string().trim().min(3).max(1000),
  town: z.string().trim().max(80),
  trade: z.string().trim().max(80),
});

export type CaptionResult =
  | { ok: true; facebook: string; instagram: string; hashtags: string[] }
  | { ok: false; error: string };

const schema = {
  type: "object",
  properties: {
    facebook: { type: "string" },
    instagram: { type: "string" },
    hashtags: { type: "array", items: { type: "string" } },
  },
  required: ["facebook", "instagram", "hashtags"],
  additionalProperties: false,
};

export const generateCaptions = createServerFn({ method: "POST" })
  .inputValidator((d) => InputSchema.parse(d))
  .handler(async ({ data }): Promise<CaptionResult> => {
    const prompt = `You write social posts for a local tradesperson.
Trade: ${data.trade || "builder / tradesperson"}
Town or area: ${data.town || "not given"}
Their note about the job: ${data.note}

Look at the photo of the finished job. Write:
- facebook: a friendly, down-to-earth Facebook post (3-5 short sentences) describing the job, proud but not boastful, ending with a soft call to action like "Get in touch for a free quote". No hashtags in it.
- instagram: a punchier Instagram caption (2-3 short lines, a couple of fitting emojis). No hashtags in it.
- hashtags: 12-15 hashtags without spaces, each starting with #, mixing local ones built from the town/area (e.g. #${(data.town || "Local").replace(/\s+/g, "")}Builder) with trade and job ones.
Only describe what the photo and note support. Return JSON.`;
    try {
      const stream = await streamResponse({
        model: "openai/gpt-6-astra",
        input: [
          {
            role: "user",
            content: [
              { type: "input_text", text: prompt },
              { type: "input_image", image_url: data.imageDataUrl, detail: "auto" },
            ],
          },
        ],
        text: { format: { type: "json_schema", name: "captions", schema, strict: true } },
      });
      let text = "";
      for await (const ev of stream) {
        if (ev.type === "response.output_text.delta") text += ev.delta;
      }
      const parsed = z
        .object({ facebook: z.string(), instagram: z.string(), hashtags: z.array(z.string()) })
        .parse(JSON.parse(text));
      const hashtags = parsed.hashtags.map((h) => (h.startsWith("#") ? h : `#${h}`).replace(/\s+/g, ""));
      return { ok: true, ...parsed, hashtags };
    } catch (e) {
      console.error("caption generation failed", e);
      if (e instanceof GatewayError && e.httpStatus === 402)
        return { ok: false, error: "AI credits have run out. Please top up and try again." };
      if (e instanceof GatewayError && e.httpStatus === 429)
        return { ok: false, error: "Too many requests right now. Please wait a moment and try again." };
      return { ok: false, error: "Couldn't write captions this time. Please try again." };
    }
  });
