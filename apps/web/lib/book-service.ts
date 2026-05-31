import { createBookRecord, getBookById, updateBookById } from "@/lib/storybook-store";
import { analyzeChildPhotos, generateStoryAndPrompts, generatePageImageUrls } from "@/lib/ai";
import { generateBookPdf } from "@/lib/pdf";
import type { BookInput } from "@/types/book";

const activeGeneration = new Set<string>();

const updateGenerationState = async (
  bookId: string,
  params: { progress: number; statusMessage: string },
) => {
  await updateBookById(bookId, (current) => ({
    ...current,
    progress: params.progress,
    statusMessage: params.statusMessage,
    status: "generating",
  }));
};

export const createBook = async (input: BookInput) => {
  return createBookRecord(input);
};

export const generateBook = async (bookId: string) => {
  if (activeGeneration.has(bookId)) {
    throw new Error("Book is already generating");
  }
  activeGeneration.add(bookId);

  const book = await getBookById(bookId);
  if (!book) {
    activeGeneration.delete(bookId);
    throw new Error("Book not found");
  }

  if (book.status === "ready") {
    activeGeneration.delete(bookId);
    return book;
  }

  try {
    await updateGenerationState(bookId, { progress: 6, statusMessage: "准备生成任务..." });
    await updateGenerationState(bookId, { progress: 12, statusMessage: "分析孩子照片..." });
    const childProfile = await analyzeChildPhotos(book.photos);

    await updateGenerationState(bookId, { progress: 36, statusMessage: "创作故事内容..." });
    const input: BookInput = {
      childName: book.childName,
      childAge: book.childAge,
      theme: book.theme,
      animal: book.animal,
      purpose: book.purpose,
      photos: book.photos,
    };
    const story = await generateStoryAndPrompts(input, childProfile);

    await updateGenerationState(bookId, { progress: 52, statusMessage: "绘制绘本插画..." });
    const pagesWithImages = await generatePageImageUrls(story.pages, async (done, total) => {
      const p = 52 + Math.round((done / total) * 34);
      await updateGenerationState(bookId, { progress: p, statusMessage: `正在生成插画 ${done}/${total}` });
    });

    const updated = await updateBookById(bookId, (current) => ({
      ...current,
      title: story.title,
      summary: story.summary,
      childProfile,
      pages: pagesWithImages,
      coverUrl: pagesWithImages[0]?.imageUrl,
      progress: 90,
      statusMessage: "合成 PDF 文件...",
      status: "generating",
      errorMessage: undefined,
    }));

    if (!updated) throw new Error("Failed to update book during generation");
    const pdfUrl = await generateBookPdf(updated);

    const readyBook = await updateBookById(bookId, (current) => ({
      ...current,
      pdfUrl,
      progress: 100,
      statusMessage: "绘本已完成",
      status: "ready",
      errorMessage: undefined,
    }));
    if (!readyBook) throw new Error("Failed to finalize book");
    return readyBook;
  } catch (error) {
    await updateBookById(bookId, (current) => ({
      ...current,
      status: "failed",
      statusMessage: "生成失败",
      errorMessage: error instanceof Error ? error.message : "Unknown generation error",
    }));
    throw error;
  } finally {
    activeGeneration.delete(bookId);
  }
};

export const startBookGeneration = async (bookId: string, force = false) => {
  const book = await getBookById(bookId);
  if (!book) throw new Error("Book not found");

  if (activeGeneration.has(bookId)) return { started: false, reason: "generating" as const };
  if (book.status === "ready") return { started: false, reason: "ready" as const };
  if (book.status === "generating" && !force) {
    return { started: false, reason: "generating" as const };
  }
  if (book.status === "failed" && !force) {
    return { started: false, reason: "failed" as const };
  }

  if (force) {
    await updateBookById(bookId, (current) => ({
      ...current,
      progress: 0,
      status: "pending",
      statusMessage: "等待重试",
      errorMessage: undefined,
    }));
  }

  void generateBook(bookId);
  return { started: true as const, reason: "started" as const };
};

export const markBookPaid = async (bookId: string, stripeSessionId?: string) => {
  const updated = await updateBookById(bookId, (current) => ({
    ...current,
    paymentStatus: "paid",
    paidAt: new Date().toISOString(),
    stripeSessionId: stripeSessionId || current.stripeSessionId,
  }));
  return updated;
};
