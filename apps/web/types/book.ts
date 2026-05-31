export type BookStatus = "pending" | "generating" | "ready" | "failed";
export type PaymentStatus = "unpaid" | "paid";

export type BookInput = {
  childName: string;
  childAge?: string;
  animal: string;
  theme: string;
  purpose?: string;
  photos: string[];
};

export type StoryPage = {
  pageIndex: number;
  pageText: string;
  prompt: string;
  imageUrl?: string;
};

export type Book = {
  id: string;
  userId?: string;
  title: string;
  summary: string;
  theme: string;
  animal: string;
  childName: string;
  childAge?: string;
  purpose?: string;
  photos: string[];
  coverUrl?: string;
  pdfUrl?: string;
  childProfile?: string;
  statusMessage?: string;
  progress: number;
  errorMessage?: string;
  paymentStatus: PaymentStatus;
  paidAt?: string;
  stripeSessionId?: string;
  status: BookStatus;
  pages: StoryPage[];
  createdAt: string;
  updatedAt: string;
};
