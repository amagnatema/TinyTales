import { renderToBuffer, Document, Page, Text, Image, StyleSheet } from "@react-pdf/renderer";
import { promises as fs } from "node:fs";
import path from "node:path";
import type { Book } from "@/types/book";

const styles = StyleSheet.create({
  page: {
    padding: 24,
    fontSize: 12,
    color: "#2e241d",
  },
  title: {
    fontSize: 22,
    marginBottom: 12,
  },
  image: {
    width: "100%",
    height: 420,
    objectFit: "cover",
    marginBottom: 12,
  },
  text: {
    lineHeight: 1.5,
  },
  pageNumber: {
    marginTop: 10,
    fontSize: 10,
    color: "#6d5a4c",
  },
});

const toPublicPath = (bookId: string) => `/generated/${bookId}.pdf`;

export const generateBookPdf = async (book: Book): Promise<string> => {
  const pdfDoc = (
    <Document>
      <Page size="A4" style={styles.page}>
        <Text style={styles.title}>{book.title}</Text>
        <Text style={styles.text}>{book.summary}</Text>
      </Page>
      {book.pages.map((p) => (
        <Page key={p.pageIndex} size="A4" style={styles.page}>
          {p.imageUrl && !p.imageUrl.startsWith("data:image/svg+xml") ? (
            <Image src={p.imageUrl} style={styles.image} />
          ) : null}
          <Text style={styles.text}>{p.pageText}</Text>
          <Text style={styles.pageNumber}>Page {p.pageIndex}</Text>
        </Page>
      ))}
    </Document>
  );

  const buffer = await renderToBuffer(pdfDoc);
  const dir = path.join(process.cwd(), "public", "generated");
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, `${book.id}.pdf`), buffer);
  return toPublicPath(book.id);
};
