import Link from "next/link";
import Image from "next/image";

export default function LandingPage() {
  return (
    <main className="section">
      <section className="container">
        <div className="hero-banner panel">
          <Image
            src="/hero-bg.png"
            alt="TinyTales watercolor style preview"
            fill
            priority
            className="hero-banner-image"
          />
          <div className="hero-banner-overlay" />
          <div className="hero-banner-content">
            <h1 className="hero-title">
              让孩子成为
              <br />
              故事里的<span className="hero-highlight">主角</span>
            </h1>
            <p className="hero-subtitle">
              上传照片，定制专属故事绘本。给孩子一份独一无二、可打印的成长礼物。
            </p>
            <div className="hero-actions">
              <Link href="/create" className="btn btn-primary">
                开始创作专属绘本
              </Link>
              <Link href="/pricing" className="btn btn-muted">
                查看套餐
              </Link>
            </div>
            <div className="feature-bullets">
              <span className="bullet">个性化故事</span>
              <span className="bullet">专属插画</span>
              <span className="bullet">可下载 PDF</span>
              <span className="bullet">永久保存</span>
            </div>
          </div>
        </div>
      </section>

      <section className="container section">
        <h2 style={{ marginTop: 0, marginBottom: 14 }}>一本专属于孩子的绘本</h2>
        <div className="steps-grid">
          {[
            { icon: "🖼️", title: "上传照片", desc: "上传孩子的清晰照片 1~3 张" },
            { icon: "📝", title: "填写信息", desc: "名字、喜欢动物和故事主题" },
            { icon: "✨", title: "AI 创作", desc: "自动生成故事与逐页插图" },
            { icon: "📘", title: "成品绘本", desc: "在线预览并下载打印版 PDF" },
          ].map((item) => (
            <div key={item.title} className="card step-card">
              <span className="step-icon">{item.icon}</span>
              <h3 className="step-title">{item.title}</h3>
              <p className="step-desc">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container" style={{ paddingBottom: 64 }}>
        <h2 style={{ marginTop: 0, marginBottom: 14 }}>绘本示例</h2>
        <div className="example-grid">
          {["小满的星空探险", "和小兔子的森林之旅", "小宇的恐龙乐园"].map((title, index) => (
            <article key={title} className="card example-card">
              <div className="example-thumb">
                <Image
                  src="/ui-reference.png"
                  alt={title}
                  width={380}
                  height={260}
                  style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: `${25 + index * 18}% center` }}
                />
              </div>
              <h3 className="example-title">{title}</h3>
              <p className="example-tag">{index === 0 ? "勇敢" : index === 1 ? "友谊" : "想象力"}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
