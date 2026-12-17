import Link from "next/link";
import PageEnd from "@/components/PageEnd";

export default function NotFound() {
  return (
    <>
      <main className="page">
        <h1 className="chapter-title">찾는 쪽이 없어요</h1>
        <p>목차에서 다시 골라 주세요.</p>
        <Link href="/">표지로</Link>
      </main>
      <PageEnd />
    </>
  );
}
