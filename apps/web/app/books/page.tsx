import Link from "next/link";
import { listBooks } from "@/lib/storybook-store";

export const runtime = "nodejs";

export default async function BooksPage() {
  const books = await listBooks();

  return (
    <main className="section">
      <div className="container" style={{ display: "grid", gap: 12, maxWidth: 920 }}>
        <h1 style={{ margin: 0 }}>我的绘本</h1>
        {books.length === 0 ? (
          <div className="card">还没有绘本，先去创建第一本吧。</div>
        ) : (
          <div className="books-grid">
            {books.map((book) => (
              <div key={book.id} className="card book-row">
                <div>
                  <h3 style={{ margin: 0 }}>{book.title}</h3>
                  <p className="muted-text" style={{ marginTop: 4 }}>
                    {book.childName} · {book.theme} · {book.status} · {book.progress || 0}%
                  </p>
                  <p className="muted-text" style={{ marginTop: 2 }}>
                    支付状态：{book.paymentStatus === "paid" ? "已支付" : "未支付"}
                  </p>
                  {book.status === "failed" && book.errorMessage ? (
                    <p className="error-text" style={{ marginTop: 6 }}>
                      {book.errorMessage}
                    </p>
                  ) : null}
                </div>
                {book.status === "ready" ? (
                  <Link href={`/preview/${book.id}`} className="btn btn-muted">
                    查看
                  </Link>
                ) : book.status === "failed" ? (
                  <Link href={`/generating?bookId=${book.id}&force=1`} className="btn btn-primary">
                    重试生成
                  </Link>
                ) : (
                  <Link href={`/generating?bookId=${book.id}`} className="btn btn-muted">
                    继续生成
                  </Link>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
