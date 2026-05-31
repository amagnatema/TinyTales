import Link from "next/link";
import { getBookById } from "@/lib/storybook-store";
import { markBookPaid } from "@/lib/book-service";

type Props = {
  searchParams: Promise<{ bookId?: string; mock?: string }>;
};

export const runtime = "nodejs";

export default async function PaymentSuccessPage({ searchParams }: Props) {
  const { bookId, mock } = await searchParams;
  if (bookId && mock === "1") {
    await markBookPaid(bookId, "mock-session");
  }
  const book = bookId ? await getBookById(bookId) : undefined;
  const isPaid = book?.paymentStatus === "paid";

  return (
    <main className="section">
      <div className="container" style={{ maxWidth: 760 }}>
        <div className="card" style={{ display: "grid", gap: 12 }}>
          <h1 style={{ margin: 0 }}>支付成功</h1>
          <p className="muted-text" style={{ margin: 0 }}>
            {mock === "1"
              ? "当前是本地 mock 支付流程。"
              : isPaid
                ? "订单已完成，绘本已解锁下载。"
                : "订单支付成功，正在等待支付回调确认，请稍后刷新。"}
          </p>

          {book ? (
            <>
              <div className="card" style={{ background: "#fcfaf6" }}>
                <h2 style={{ margin: 0, fontSize: 20 }}>{book.title}</h2>
                <p className="muted-text" style={{ marginTop: 8 }}>
                  {book.childName} · {book.theme} · {book.status} ·{" "}
                  {isPaid ? "已支付" : "待确认"}
                </p>
              </div>

              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <Link href={`/preview/${book.id}`} className="btn btn-primary">
                  查看绘本
                </Link>
                {book.pdfUrl && isPaid ? (
                  <a href={book.pdfUrl} target="_blank" rel="noreferrer" className="btn btn-muted">
                    下载 PDF
                  </a>
                ) : (
                  <>
                    {book.pdfUrl ? (
                      <button className="btn btn-muted" disabled type="button">
                        等待支付确认
                      </button>
                    ) : (
                      <Link href={`/generating?bookId=${book.id}`} className="btn btn-muted">
                        继续生成
                      </Link>
                    )}
                  </>
                )}
              </div>
            </>
          ) : (
            <p className="muted-text" style={{ margin: 0 }}>
              未找到绘本信息，请到「我的绘本」查看订单状态。
            </p>
          )}

          <div>
            <Link href="/books" className="btn btn-ghost">
              前往我的绘本
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
