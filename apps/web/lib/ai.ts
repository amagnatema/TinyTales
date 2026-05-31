import OpenAI from "openai";
import { z } from "zod";
import { promises as fs } from "node:fs";
import path from "node:path";
import { env } from "@/lib/env";
import { buildStoryPrompt, childProfilePrompt } from "@/prompts/story";
import type { BookInput, StoryPage } from "@/types/book";

const storySchema = z.object({
  title: z.string().min(1),
  summary: z.string().min(1),
  pages: z.array(
    z.object({
      pageIndex: z.number().int().positive(),
      pageText: z.string().min(1),
      prompt: z.string().min(1),
    }),
  ),
});

const fallbackStory = (input: BookInput): { title: string; summary: string; pages: StoryPage[] } => ({
  title: `${input.childName} and the ${input.theme} Adventure`,
  summary: `A gentle bedtime adventure starring ${input.childName} and a brave ${input.animal}.`,
  pages: Array.from({ length: 10 }).map((_, idx) => ({
    pageIndex: idx + 1,
    pageText: `${input.childName} walked with the ${input.animal} through the ${input.theme} path and discovered one magical surprise.`,
    prompt: `watercolor children's book illustration, child named ${input.childName}, ${input.animal}, ${input.theme}, warm natural light, low saturation, printable composition`,
  })),
});

const getOpenAI = () => {
  if (!env.openaiApiKey) return undefined;
  return new OpenAI({ apiKey: env.openaiApiKey });
};

const fallbackImage = (pageIndex: number) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1536">
  <rect width="100%" height="100%" fill="#f7ecdf" />
  <text x="50%" y="48%" dominant-baseline="middle" text-anchor="middle" font-size="56" fill="#5c4330" font-family="Arial">TinyTales</text>
  <text x="50%" y="55%" dominant-baseline="middle" text-anchor="middle" font-size="36" fill="#5c4330" font-family="Arial">Page ${pageIndex}</text>
</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

const parseJsonObject = (text: string) => {
  const trimmed = text.trim();
  const start = trimmed.indexOf("{");
  const end = trimmed.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) {
    throw new Error("No JSON object found in AI response");
  }
  return JSON.parse(trimmed.slice(start, end + 1));
};

const localPhotoToDataUrl = async (photoUrl: string): Promise<string | undefined> => {
  if (!photoUrl.startsWith("/")) return undefined;
  const filePath = path.join(process.cwd(), "public", photoUrl.replace(/^\/+/, ""));
  try {
    const buffer = await fs.readFile(filePath);
    const ext = path.extname(filePath).slice(1).toLowerCase();
    const mime =
      ext === "png" ? "image/png" : ext === "webp" ? "image/webp" : "image/jpeg";
    return `data:${mime};base64,${buffer.toString("base64")}`;
  } catch {
    return undefined;
  }
};

export const analyzeChildPhotos = async (photoUrls: string[]): Promise<string> => {
  const fallbackProfile =
    '{"hair":"unknown","face":"friendly","outfit":"casual","vibe":"warm","storybook_description":"cheerful child in a watercolor story world"}';

  const client = getOpenAI();
  if (!client || photoUrls.length === 0) return fallbackProfile;

  try {
    const dataUrls = (
      await Promise.all(photoUrls.slice(0, 3).map((url) => localPhotoToDataUrl(url)))
    ).filter(Boolean) as string[];

    if (dataUrls.length === 0) return fallbackProfile;

    const content = [
      { type: "input_text" as const, text: childProfilePrompt },
      ...dataUrls.map((url) => ({
        type: "input_image" as const,
        image_url: url,
        detail: "auto" as const,
      })),
    ];

    const response = await client.responses.create({
      model: "gpt-5",
      input: [{ role: "user", content }],
    });
    const parsed = parseJsonObject(response.output_text || "");
    return JSON.stringify(parsed);
  } catch {
    return fallbackProfile;
  }
};

export const generateStoryAndPrompts = async (
  input: BookInput,
  childProfile: string,
): Promise<{ title: string; summary: string; pages: StoryPage[] }> => {
  const client = getOpenAI();
  if (!client) return fallbackStory(input);

  try {
    const response = await client.responses.create({
      model: "gpt-5",
      input: buildStoryPrompt(input, childProfile),
    });

    const content = response.output_text || "";
    const parsed = parseJsonObject(content);
    const data = storySchema.parse(parsed);
    return {
      title: data.title,
      summary: data.summary,
      pages: data.pages.map((p) => ({
        pageIndex: p.pageIndex,
        pageText: p.pageText,
        prompt: p.prompt,
      })),
    };
  } catch {
    return fallbackStory(input);
  }
};

export const generatePageImageUrls = async (
  pages: StoryPage[],
  onProgress?: (done: number, total: number) => Promise<void> | void,
): Promise<StoryPage[]> => {
  const client = getOpenAI();
  if (!client) {
    const fallback = pages.map((page) => ({
      ...page,
      imageUrl: fallbackImage(page.pageIndex),
    }));
    if (onProgress) {
      for (let i = 0; i < fallback.length; i += 1) {
        await onProgress(i + 1, fallback.length);
      }
    }
    return fallback;
  }

  const withImages: StoryPage[] = [];
  for (const page of pages) {
    try {
      const image = await client.images.generate({
        model: "gpt-image-1",
        prompt: page.prompt,
        size: "1024x1536",
      });
      const first = image.data?.[0];
      if (first?.url) {
        withImages.push({ ...page, imageUrl: first.url });
        if (onProgress) {
          await onProgress(withImages.length, pages.length);
        }
        continue;
      }
    } catch {
      // keep fallback below
    }
    withImages.push({
      ...page,
      imageUrl: fallbackImage(page.pageIndex),
    });
    if (onProgress) {
      await onProgress(withImages.length, pages.length);
    }
  }
  return withImages;
};
