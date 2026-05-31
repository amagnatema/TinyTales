import type { BookInput } from "@/types/book";

export const buildStoryPrompt = (input: BookInput, childProfile: string) => {
  return `You are a children's storybook writer.
Return ONLY valid JSON with this schema:
{
  "title": "string",
  "summary": "string",
  "pages": [
    {
      "pageIndex": 1,
      "pageText": "string",
      "prompt": "string"
    }
  ]
}

Rules:
- Total 10 pages.
- Tone: warm, bedtime-safe, optimistic.
- Child identity must stay consistent.
- Visual style in prompt: watercolor children's book, soft natural light, low saturation, printable quality.
- pageIndex must start from 1 and increment by 1.

Child profile:
${childProfile}

Input:
name: ${input.childName}
age: ${input.childAge || "unknown"}
favorite animal: ${input.animal}
theme: ${input.theme}
purpose: ${input.purpose || "bedtime memory gift"}`;
};

export const childProfilePrompt = `Analyze child photos and return short JSON only:
{
  "hair": "",
  "face": "",
  "outfit": "",
  "vibe": "",
  "storybook_description": ""
}`;
