import { GeneratingClient } from "@/components/generating-client";

type Props = {
  searchParams: Promise<{ bookId?: string; force?: string }>;
};

export default async function GeneratingPage({ searchParams }: Props) {
  const { bookId, force } = await searchParams;
  return (
    <main className="section">
      <div className="container">
        {bookId ? (
          <GeneratingClient bookId={bookId} forceStart={force === "1"} />
        ) : (
          <div className="card">缺少 bookId 参数。</div>
        )}
      </div>
    </main>
  );
}
