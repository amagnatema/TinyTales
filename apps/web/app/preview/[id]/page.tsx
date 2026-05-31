import { notFound } from "next/navigation";
import { getBookById } from "@/lib/storybook-store";
import { PreviewBook } from "@/components/preview-book";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function PreviewPage({ params }: Props) {
  const { id } = await params;
  const book = await getBookById(id);
  if (!book) {
    notFound();
  }

  return (
    <main className="section">
      <div className="container">
        <PreviewBook book={book} />
      </div>
    </main>
  );
}
