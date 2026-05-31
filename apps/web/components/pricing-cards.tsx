"use client";

import { useState } from "react";

const plans = [
  {
    id: "1",
    title: "单本绘本",
    price: "$9.9",
    desc: "生成 1 本专属绘本，含 PDF 下载",
  },
  {
    id: "3",
    title: "3 本套餐",
    price: "$19",
    desc: "适合兄弟姐妹或送礼场景",
  },
] as const;

export const PricingCards = ({ initialBookId = "" }: { initialBookId?: string }) => {
  const [bookId, setBookId] = useState(initialBookId);
  const [selectedPack, setSelectedPack] = useState<"1" | "3">("1");
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const startCheckout = async (pack: "1" | "3") => {
    setLoadingPlan(pack);
    setError(null);
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pack, bookId }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "支付创建失败");
      window.location.href = result.url;
    } catch (err) {
      setError(err instanceof Error ? err.message : "支付创建失败");
    } finally {
      setLoadingPlan(null);
    }
  };

  return (
    <div style={{ display: "grid", gap: 14 }}>
      <div className="card">
        <div className="field">
          <label htmlFor="bookId">绘本 ID（从预览页自动带入，也可手动粘贴）</label>
          <input
            id="bookId"
            value={bookId}
            onChange={(e) => setBookId(e.target.value)}
            placeholder="输入或粘贴绘本 ID"
          />
        </div>
      </div>

      <div className="pricing-grid">
        {plans.map((plan) => (
          <button
            key={plan.id}
            type="button"
            className={`panel pricing-option ${selectedPack === plan.id ? "selected" : ""}`}
            onClick={() => setSelectedPack(plan.id)}
          >
            <span className={`dot-radio ${selectedPack === plan.id ? "active" : ""}`} />
            <span>
              <p className="pricing-title">{plan.title}</p>
              <p className="pricing-desc">{plan.desc}</p>
            </span>
            <span className="pricing-price">{plan.price}</span>
          </button>
        ))}
      </div>

      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <button
          className="btn btn-primary"
          onClick={() => startCheckout(selectedPack)}
          disabled={!bookId || loadingPlan !== null}
          type="button"
        >
          {loadingPlan ? "跳转支付中..." : "立即开始创作"}
        </button>
        <p className="muted-text" style={{ alignSelf: "center" }}>
          安全支付，支付成功后可下载 PDF
        </p>
      </div>
      {error ? <p className="error-text">{error}</p> : null}
    </div>
  );
};
