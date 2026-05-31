import { CreateBookForm } from "@/components/create-book-form";
import Image from "next/image";
import Link from "next/link";

export default function CreatePage() {
  return (
    <main className="section">
      <div className="container create-wizard">
        <section className="create-wizard-panel">
          <header className="create-wizard-head">
            <div className="create-topline">
              <Link href="/" className="create-back">
                ← 返回
              </Link>
              <div className="create-steps-line" aria-label="创作步骤">
                {["上传照片", "填写信息", "开始创作", "完成"].map((label, index) => (
                  <div key={label} className={`create-step ${index < 2 ? "active" : ""}`}>
                    <span className="create-step-dot">{index + 1}</span>
                    <span className="create-step-label">{label}</span>
                  </div>
                ))}
              </div>
            </div>

            <h1 style={{ margin: 0 }}>上传孩子的照片</h1>
            <p className="muted-text">我们会根据照片为孩子生成绘本主角形象</p>
          </header>

          <div className="create-content">
            <div className="create-left">
              <CreateBookForm />
            </div>
            <div className="create-right">
              <div className="create-illustration-wrap">
                <Image src="/hero-bg.png" alt="child and puppy illustration" width={620} height={620} />
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
