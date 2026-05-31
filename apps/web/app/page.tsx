import Link from "next/link";
import Image from "next/image";

export default function LandingPage() {
  return (
    <main className="section">
      <section className="container">
        <div className="hero-banner">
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
            { title: "上传照片", desc: "上传孩子的清晰照片 1~3 张" },
            { title: "填写信息", desc: "名字、喜欢动物和故事主题" },
            { title: "AI 创作", desc: "自动生成故事与逐页插图" },
            { title: "成品绘本", desc: "在线预览并下载打印版 PDF" },
          ].map((item, index) => (
            <div key={item.title} className="card step-card">
              <p className="step-index">0{index + 1}</p>
              <h3 className="step-title">{item.title}</h3>
              <p className="step-desc">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container" style={{ paddingBottom: 64 }}>
        <h2 style={{ marginTop: 0, marginBottom: 6 }}>绘本示例</h2>
        <p className="muted-text" style={{ marginBottom: 14 }}>
          三种不同风格的故事氛围示例
        </p>
        <div className="example-grid">
          {[
            {
              title: "小星星的梦境冒险",
              subtitle: "一个关于勇敢与想象的睡前故事",
              tag: "睡前故事",
              icon: "🌙",
              image: "/example-1.png",
              tone: "night",
            },
            {
              title: "小宇和森林伙伴们",
              subtitle: "一段关于友谊与成长的奇妙旅程",
              tag: "成长冒险",
              icon: "🌿",
              image: "/example-2.png",
              tone: "forest",
            },
            {
              title: "云朵城堡的秘密",
              subtitle: "一场充满想象力的奇幻冒险",
              tag: "奇幻梦想",
              icon: "🏰",
              image: "/example-3.png",
              tone: "cloud",
            },
          ].map((item) => (
            <article key={item.title} className="card example-card">
              <div className="example-thumb">
                <Image
                  src={item.image}
                  alt={item.title}
                  width={380}
                  height={260}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              </div>
              <div className={`example-content tone-${item.tone}`}>
                <h3 className="example-title">{item.title}</h3>
                <p className="example-subtitle">{item.subtitle}</p>
                <p className="example-tagline">
                  <span className="example-icon">{item.icon}</span>
                  <span className="example-chip">{item.tag}</span>
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
