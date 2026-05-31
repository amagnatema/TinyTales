"use client";

import { useState } from "react";
import Link from "next/link";
import type { Book } from "@/types/book";

export const PreviewBook = ({ book }: { book: Book }) => {
  const [current, setCurrent] = useState(0);
  const page = book.pages[current];
  const isPaid = book.paymentStatus === "paid";

  return (
    <div className="preview-shell">
      <section className="card" style={{ display: "grid", gap: 8 }}>
        <h2 style={{ margin: 0 }}>{book.title}</h2>
        <p className="muted-text">{book.summary}</p>
        <p style={{ margin: 0, fontSize: 13, color: "var(--muted)" }}>
          状态：
          <strong style={{ color: "var(--success)", marginLeft: 4 }}>
            {book.status === "ready" ? "已完成" : book.status}
          </strong>
        </p>
        <p style={{ margin: 0, fontSize: 13, color: "var(--muted)" }}>
          支付：
          <strong style={{ color: isPaid ? "var(--success)" : "#c27417", marginLeft: 4 }}>
            {isPaid ? "已支付" : "未支付"}
          </strong>
        </p>
      </section>

      <section className="card" style={{ display: "grid", gap: 14 }}>
        <div className="preview-main">
          <div className="thumb-list">
            {book.pages.map((item, index) => (
              <button
                key={item.pageIndex}
                className={`thumb-item ${index === current ? "active" : ""}`}
                onClick={() => setCurrent(index)}
                aria-label={`Go to page ${item.pageIndex}`}
                type="button"
              >
                {item.imageUrl ? (
                  <img src={item.imageUrl} alt={`缩略图 ${item.pageIndex}`} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                ) : null}
              </button>
            ))}
          </div>
          <div className="book-stage">
            {page?.imageUrl ? <img src={page.imageUrl} alt={`Page ${page.pageIndex}`} /> : null}
            <div className="book-copy">
              <p style={{ margin: 0, lineHeight: 1.6 }}>{page?.pageText}</p>
            </div>
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
          <div style={{ display: "flex", gap: 8 }}>
            <button
              className="btn btn-ghost"
              onClick={() => setCurrent((v) => Math.max(0, v - 1))}
              disabled={current === 0}
              type="button"
            >
              上一页
            </button>
            <button
              className="btn btn-ghost"
              onClick={() => setCurrent((v) => Math.min(book.pages.length - 1, v + 1))}
              disabled={current === book.pages.length - 1}
              type="button"
            >
              下一页
            </button>
          </div>
          <span className="muted-text">
            第 {current + 1} 页 / 共 {book.pages.length} 页
          </span>
        </div>
      </section>

      <section style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        <Link href={`/pricing?bookId=${book.id}`} className="btn btn-primary">
          购买并下载
        </Link>
        {book.pdfUrl && isPaid ? (
          <a href={book.pdfUrl} target="_blank" rel="noreferrer" className="btn btn-muted">
            打开 PDF
          </a>
        ) : book.pdfUrl ? (
          <button className="btn btn-muted" type="button" disabled>
            支付后可下载
          </button>
        ) : null}
      </section>
    </div>
  );
};
