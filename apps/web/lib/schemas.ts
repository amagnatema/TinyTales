import { z } from "zod";

export const createBookSchema = z.object({
  childName: z.string().min(1),
  childAge: z.string().optional(),
  animal: z.string().min(1),
  theme: z.string().min(1),
  purpose: z.string().optional(),
  photos: z.array(z.string()).min(1).max(3),
});

export const generateBookSchema = z.object({
  bookId: z.string().uuid(),
  force: z.boolean().optional(),
});
