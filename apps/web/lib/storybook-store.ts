import { promises as fs } from "node:fs";
import path from "node:path";
import { env } from "@/lib/env";
import type { Book, BookInput, PaymentStatus, StoryPage } from "@/types/book";

type DatabaseShape = {
  books: Book[];
};

type BookRow = {
  id: string;
  user_id: string | null;
  title: string;
  summary: string;
  theme: string;
  animal: string;
  child_name: string;
  child_age: string | null;
  purpose: string | null;
  photos: string[];
  cover_url: string | null;
  pdf_url: string | null;
  child_profile: string | null;
  status_message: string | null;
  progress: number;
  error_message: string | null;
  payment_status: PaymentStatus;
  paid_at: string | null;
  stripe_session_id: string | null;
  status: Book["status"];
  created_at: string;
  updated_at: string;
};

type PageRow = {
  id: string;
  book_id: string;
  page_index: number;
  page_text: string;
  prompt: string;
  image_url: string | null;
  created_at: string;
};

const DATA_DIR = path.join(process.cwd(), ".data");
const DB_FILE = path.join(DATA_DIR, "books.json");
const nowIso = () => new Date().toISOString();

const createEmptyDb = (): DatabaseShape => ({ books: [] });

const ensureDb = async () => {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(DB_FILE);
  } catch {
    await fs.writeFile(DB_FILE, JSON.stringify(createEmptyDb(), null, 2), "utf8");
  }
};

const readDb = async (): Promise<DatabaseShape> => {
  await ensureDb();
  const raw = await fs.readFile(DB_FILE, "utf8");
  return JSON.parse(raw) as DatabaseShape;
};

const writeDb = async (db: DatabaseShape) => {
  await fs.writeFile(DB_FILE, JSON.stringify(db, null, 2), "utf8");
};

const normalizeBook = (book: Book): Book => ({
  ...book,
  progress: typeof book.progress === "number" ? book.progress : 0,
  paymentStatus: book.paymentStatus || "unpaid",
});

const fallbackPages = (childName: string, animal: string, theme: string): StoryPage[] =>
  Array.from({ length: 10 }).map((_, index) => ({
    pageIndex: index + 1,
    pageText: `Page ${index + 1}: ${childName} and ${animal} explore a ${theme} world together and learn kindness.`,
    prompt: `watercolor children's book illustration, ${childName} with ${animal}, ${theme}, warm light, soft colors, clean composition`,
  }));

const supabaseConfig = () => {
  const url = env.supabaseUrl;
  const key = env.supabaseServiceRoleKey;
  if (!url || !key) return undefined;
  return { url, key };
};

const isSupabaseEnabled = () => Boolean(supabaseConfig());

const supabaseFetch = async <T>(
  endpoint: string,
  init: RequestInit = {},
  preferRepresentation = false,
): Promise<T> => {
  const config = supabaseConfig();
  if (!config) throw new Error("Supabase is not configured.");

  const headers = new Headers(init.headers);
  headers.set("apikey", config.key);
  headers.set("Authorization", `Bearer ${config.key}`);
  if (init.body) headers.set("Content-Type", "application/json");
  if (preferRepresentation) headers.set("Prefer", "return=representation");

  const response = await fetch(`${config.url}/rest/v1/${endpoint}`, {
    ...init,
    headers,
    cache: "no-store",
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Supabase request failed (${response.status}): ${text}`);
  }

  const text = await response.text();
  if (!text) return [] as T;
  return JSON.parse(text) as T;
};

const pageToRow = (bookId: string, page: StoryPage): Omit<PageRow, "id" | "created_at"> => ({
  book_id: bookId,
  page_index: page.pageIndex,
  page_text: page.pageText,
  prompt: page.prompt,
  image_url: page.imageUrl || null,
});

const bookToRow = (book: Book): BookRow => ({
  id: book.id,
  user_id: book.userId || null,
  title: book.title,
  summary: book.summary,
  theme: book.theme,
  animal: book.animal,
  child_name: book.childName,
  child_age: book.childAge || null,
  purpose: book.purpose || null,
  photos: book.photos,
  cover_url: book.coverUrl || null,
  pdf_url: book.pdfUrl || null,
  child_profile: book.childProfile || null,
  status_message: book.statusMessage || null,
  progress: book.progress,
  error_message: book.errorMessage || null,
  payment_status: book.paymentStatus,
  paid_at: book.paidAt || null,
  stripe_session_id: book.stripeSessionId || null,
  status: book.status,
  created_at: book.createdAt,
  updated_at: book.updatedAt,
});

const rowToBook = (row: BookRow, pages: PageRow[]): Book =>
  normalizeBook({
    id: row.id,
    userId: row.user_id || undefined,
    title: row.title,
    summary: row.summary,
    theme: row.theme,
    animal: row.animal,
    childName: row.child_name,
    childAge: row.child_age || undefined,
    purpose: row.purpose || undefined,
    photos: Array.isArray(row.photos) ? row.photos : [],
    coverUrl: row.cover_url || undefined,
    pdfUrl: row.pdf_url || undefined,
    childProfile: row.child_profile || undefined,
    statusMessage: row.status_message || undefined,
    progress: row.progress || 0,
    errorMessage: row.error_message || undefined,
    paymentStatus: row.payment_status || "unpaid",
    paidAt: row.paid_at || undefined,
    stripeSessionId: row.stripe_session_id || undefined,
    status: row.status,
    pages: pages
      .sort((a, b) => a.page_index - b.page_index)
      .map((page) => ({
        pageIndex: page.page_index,
        pageText: page.page_text,
        prompt: page.prompt,
        imageUrl: page.image_url || undefined,
      })),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  });

const groupPages = (pages: PageRow[]) => {
  const map = new Map<string, PageRow[]>();
  for (const page of pages) {
    const current = map.get(page.book_id) || [];
    current.push(page);
    map.set(page.book_id, current);
  }
  return map;
};

const createBookLocal = async (input: BookInput): Promise<Book> => {
  const db = await readDb();
  const timestamp = nowIso();
  const book: Book = {
    id: crypto.randomUUID(),
    title: `${input.childName}'s First TinyTale`,
    summary: "A personalized bedtime adventure.",
    theme: input.theme,
    animal: input.animal,
    childName: input.childName,
    childAge: input.childAge,
    purpose: input.purpose,
    photos: input.photos,
    progress: 0,
    statusMessage: "等待生成",
    paymentStatus: "unpaid",
    status: "pending",
    pages: fallbackPages(input.childName, input.animal, input.theme),
    createdAt: timestamp,
    updatedAt: timestamp,
  };

  db.books.unshift(book);
  await writeDb(db);
  return book;
};

const listBooksLocal = async (): Promise<Book[]> => {
  const db = await readDb();
  return db.books.map((book) => normalizeBook(book));
};

const getBookByIdLocal = async (id: string): Promise<Book | undefined> => {
  const db = await readDb();
  const book = db.books.find((item) => item.id === id);
  return book ? normalizeBook(book) : undefined;
};

const updateBookByIdLocal = async (
  id: string,
  updater: (book: Book) => Book,
): Promise<Book | undefined> => {
  const db = await readDb();
  const index = db.books.findIndex((book) => book.id === id);
  if (index === -1) return undefined;

  const updated = updater(normalizeBook(db.books[index]));
  db.books[index] = {
    ...updated,
    updatedAt: nowIso(),
  };
  await writeDb(db);
  return db.books[index];
};

const createBookSupabase = async (input: BookInput): Promise<Book> => {
  const timestamp = nowIso();
  const bookId = crypto.randomUUID();
  const draft: Book = {
    id: bookId,
    title: `${input.childName}'s First TinyTale`,
    summary: "A personalized bedtime adventure.",
    theme: input.theme,
    animal: input.animal,
    childName: input.childName,
    childAge: input.childAge,
    purpose: input.purpose,
    photos: input.photos,
    progress: 0,
    statusMessage: "等待生成",
    paymentStatus: "unpaid",
    status: "pending",
    pages: fallbackPages(input.childName, input.animal, input.theme),
    createdAt: timestamp,
    updatedAt: timestamp,
  };

  const row = bookToRow(draft);
  await supabaseFetch<BookRow[]>("books?select=*", {
    method: "POST",
    body: JSON.stringify(row),
  }, true);

  const pageRows = draft.pages.map((page) => pageToRow(bookId, page));
  await supabaseFetch<PageRow[]>("pages?select=*", {
    method: "POST",
    body: JSON.stringify(pageRows),
  }, true);

  const created = await getBookByIdSupabase(bookId);
  if (!created) throw new Error("Failed to create book in Supabase");
  return created;
};

const listBooksSupabase = async (): Promise<Book[]> => {
  const books = await supabaseFetch<BookRow[]>("books?select=*&order=created_at.desc");
  if (books.length === 0) return [];

  const ids = books.map((book) => book.id).join(",");
  const pages = await supabaseFetch<PageRow[]>(
    `pages?select=*&book_id=in.(${ids})&order=page_index.asc`,
  );
  const pagesByBook = groupPages(pages);

  return books.map((row) => rowToBook(row, pagesByBook.get(row.id) || []));
};

const getBookByIdSupabase = async (id: string): Promise<Book | undefined> => {
  const books = await supabaseFetch<BookRow[]>(
    `books?select=*&id=eq.${id}&limit=1`,
  );
  if (books.length === 0) return undefined;

  const pages = await supabaseFetch<PageRow[]>(
    `pages?select=*&book_id=eq.${id}&order=page_index.asc`,
  );
  return rowToBook(books[0], pages);
};

const updateBookByIdSupabase = async (
  id: string,
  updater: (book: Book) => Book,
): Promise<Book | undefined> => {
  const current = await getBookByIdSupabase(id);
  if (!current) return undefined;

  const updated = normalizeBook({
    ...updater(current),
    updatedAt: nowIso(),
  });

  const row = bookToRow(updated);
  await supabaseFetch<BookRow[]>(
    `books?id=eq.${id}&select=*`,
    {
      method: "PATCH",
      body: JSON.stringify(row),
    },
    true,
  );

  await supabaseFetch<unknown>(`pages?book_id=eq.${id}`, { method: "DELETE" });
  const pageRows = updated.pages.map((page) => pageToRow(id, page));
  if (pageRows.length > 0) {
    await supabaseFetch<PageRow[]>(
      "pages?select=*",
      {
        method: "POST",
        body: JSON.stringify(pageRows),
      },
      true,
    );
  }

  return getBookByIdSupabase(id);
};

export const createBookRecord = async (input: BookInput): Promise<Book> => {
  if (isSupabaseEnabled()) return createBookSupabase(input);
  return createBookLocal(input);
};

export const listBooks = async (): Promise<Book[]> => {
  if (isSupabaseEnabled()) return listBooksSupabase();
  return listBooksLocal();
};

export const getBookById = async (id: string): Promise<Book | undefined> => {
  if (isSupabaseEnabled()) return getBookByIdSupabase(id);
  return getBookByIdLocal(id);
};

export const updateBookById = async (
  id: string,
  updater: (book: Book) => Book,
): Promise<Book | undefined> => {
  if (isSupabaseEnabled()) return updateBookByIdSupabase(id, updater);
  return updateBookByIdLocal(id, updater);
};
