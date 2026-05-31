import { promises as fs } from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

const MAX_FILES = 3;
const MAX_FILE_SIZE = 6 * 1024 * 1024;

const extFromFile = (file: File) => {
  const typeExt = file.type.split("/")[1];
  if (typeExt) return typeExt.replace(/[^a-zA-Z0-9]/g, "");
  const fromName = file.name.split(".").pop();
  return fromName?.replace(/[^a-zA-Z0-9]/g, "") || "jpg";
};

export async function POST(request: Request) {
  try {
    const form = await request.formData();
    const files = form
      .getAll("photos")
      .filter((value): value is File => value instanceof File && value.size > 0);

    if (files.length === 0) {
      return NextResponse.json({ error: "请至少上传 1 张照片。" }, { status: 400 });
    }
    if (files.length > MAX_FILES) {
      return NextResponse.json({ error: "最多上传 3 张照片。" }, { status: 400 });
    }

    const uploadDir = path.join(process.cwd(), "public", "uploads");
    await fs.mkdir(uploadDir, { recursive: true });

    const urls: string[] = [];
    for (const file of files) {
      if (!file.type.startsWith("image/")) {
        return NextResponse.json({ error: "仅支持图片文件。" }, { status: 400 });
      }
      if (file.size > MAX_FILE_SIZE) {
        return NextResponse.json({ error: "单张图片需小于 6MB。" }, { status: 400 });
      }

      const ext = extFromFile(file);
      const filename = `${crypto.randomUUID()}.${ext}`;
      const filePath = path.join(uploadDir, filename);
      const bytes = Buffer.from(await file.arrayBuffer());
      await fs.writeFile(filePath, bytes);
      urls.push(`/uploads/${filename}`);
    }

    return NextResponse.json({ urls });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "上传失败" },
      { status: 500 },
    );
  }
}
