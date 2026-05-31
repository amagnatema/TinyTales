"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

type BookStatusResponse = {
  book: {
    id: string;
    status: "pending" | "generating" | "ready" | "failed";
    progress: number;
    statusMessage?: string;
    errorMessage?: string;
  };
};

type StartGenerationResponse = {
  started: boolean;
  reason: "started" | "ready" | "generating" | "failed";
};

const phaseStatus = (progress: number) => [
  { label: "分析照片", active: progress >= 12 },
  { label: "创作故事", active: progress >= 36 },
  { label: "绘制插画", active: progress >= 52 },
  { label: "生成 PDF", active: progress >= 90 },
];

export const GeneratingClient = ({
  bookId,
  forceStart = false,
}: {
  bookId: string;
  forceStart?: boolean;
}) => {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState(5);
  const [message, setMessage] = useState("准备生成任务...");

  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const poll = async () => {
      try {
        const response = await fetch(`/api/book/${bookId}`, { cache: "no-store" });
        const result = (await response.json()) as BookStatusResponse;
        if (!response.ok) throw new Error("获取状态失败");
        if (!active) return;

        setProgress(result.book.progress || 0);
        setMessage(result.book.statusMessage || "正在生成...");

        if (result.book.status === "ready") {
          router.replace(`/preview/${bookId}`);
          return;
        }
        if (result.book.status === "failed") {
          setError(result.book.errorMessage || "生成失败，请重试");
          return;
        }

        timer = setTimeout(poll, 1800);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : "生成失败");
      }
    };

    const start = async () => {
      try {
        const startResp = await fetch("/api/book/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ bookId, force: forceStart }),
        });
        if (!startResp.ok) {
          const payload = (await startResp.json()) as { error?: string };
          throw new Error(payload.error || "生成任务启动失败");
        }
        const started = (await startResp.json()) as StartGenerationResponse;
        if (started.reason === "ready") {
          router.replace(`/preview/${bookId}`);
          return;
        }
        if (started.reason === "failed" && !forceStart) {
          setError("当前绘本已失败，请点击重试生成。");
          return;
        }
        if (!active) return;
        await poll();
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : "生成失败");
      }
    };

    start();
    return () => {
      active = false;
      if (timer) clearTimeout(timer);
    };
  }, [bookId, forceStart, router]);

  const nodes = useMemo(() => phaseStatus(progress), [progress]);

  if (error) {
    return (
      <div className="card" style={{ maxWidth: 860, margin: "0 auto" }}>
        <p className="error-text">{error}</p>
        <div style={{ marginTop: 10 }}>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => router.replace(`/generating?bookId=${bookId}&force=1`)}
          >
            重试生成
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="card" style={{ maxWidth: 860, margin: "0 auto", display: "grid", gap: 12 }}>
      <h2 style={{ margin: 0, textAlign: "center" }}>正在为孩子创作专属绘本 ✨</h2>
      <p className="muted-text" style={{ textAlign: "center" }}>
        {message}
      </p>

      <div className="status-stepper">
        {nodes.map((item) => (
          <div key={item.label} className={`status-node ${item.active ? "active" : ""}`}>
            <span className="status-dot" />
            <span className="status-label">{item.label}</span>
          </div>
        ))}
      </div>
      <div className="progress-rail">
        <div className="progress-fill" style={{ width: `${Math.min(100, Math.max(0, progress))}%` }} />
      </div>
      <p className="muted-text" style={{ textAlign: "center" }}>
        进度约 {progress}%
      </p>
      <div className="tip-box">
        <p className="muted-text" style={{ margin: 0 }}>
          小贴士：每本绘本都是独一无二的，系统会尽量保持孩子形象一致性。
        </p>
      </div>
    </div>
  );
};
