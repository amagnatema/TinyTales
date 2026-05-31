import "./globals.css";
import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "TinyTales - Personalized Storybook",
  description: "Create a personalized storybook where your child is the hero.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="site-header">
          <div className="container site-header-inner">
            <Link href="/" className="brand" aria-label="TinyTales Home">
              <span className="brand-dot">★</span>
              TinyTales
            </Link>
            <nav className="nav-links">
              <Link href="/create">开始创作</Link>
              <Link href="/books">我的绘本</Link>
              <Link href="/pricing">价格</Link>
            </nav>
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}
