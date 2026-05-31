import { CreateBookForm } from "@/components/create-book-form";
import Image from "next/image";

export default function CreatePage() {
  return (
    <main className="section">
      <div className="container" style={{ display: "grid", gap: 16 }}>
        <div className="card" style={{ display: "grid", gap: 10 }}>
          <div className="status-stepper">
            {["上传照片", "填写信息", "开始创作", "完成"].map((label, index) => (
              <div key={label} className={`status-node ${index < 2 ? "active" : ""}`}>
                <span className="status-dot" />
                <span className="status-label">{label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="form-shell">
          <section style={{ display: "grid", gap: 12 }}>
            <h1 style={{ margin: 0 }}>上传孩子的照片</h1>
            <p className="muted-text">我们会根据照片为孩子生成绘本主角形象。</p>
            <CreateBookForm />
          </section>

          <aside className="card" style={{ overflow: "hidden", padding: 12 }}>
            <div style={{ borderRadius: 8, overflow: "hidden", border: "1px solid var(--line)" }}>
              <Image src="/ui-reference.png" alt="style guide preview" width={640} height={760} />
            </div>
            <p className="muted-text" style={{ marginTop: 10 }}>
              仅用于创作当前绘本，不会用于其他用途。
            </p>
          </aside>
        </div>
      </div>
    </main>
  );
}
