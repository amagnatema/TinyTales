import { PricingCards } from "@/components/pricing-cards";

type Props = {
  searchParams: Promise<{ bookId?: string }>;
};

export default async function PricingPage({ searchParams }: Props) {
  const { bookId } = await searchParams;
  return (
    <main className="section">
      <div className="container" style={{ display: "grid", gap: 12, maxWidth: 780 }}>
        <h1 style={{ margin: 0 }}>选择适合你的套餐</h1>
        <p className="muted-text">
          一次性支付，创作完成后可直接下载 PDF。
        </p>
        <PricingCards initialBookId={bookId} />
      </div>
    </main>
  );
}
