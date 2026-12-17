export const nav = [
  { href: "/pyeobom", label: "펴봄" },
  { href: "/specs", label: "사양 비교표" },
  { href: "/next", label: "출시 예정" },
  { href: "/support", label: "고객 지원" },
];

export const subChapters = [
  { href: "/pyeobom/revisions", label: "개정 이력" },
  { href: "/pyeobom/tests", label: "시험 성적서" },
  { href: "/pyeobom/troubleshooting", label: "고장 신고 전 확인 사항" },
];

export const readingOrder = [nav[0], ...subChapters, ...nav.slice(1)];

export function nextAction(href: string): { href: string; label: string } {
  const i = readingOrder.findIndex((c) => c.href === href);
  if (i < 0) throw new Error(`not in reading order: ${href}`);
  const next = readingOrder[i + 1];
  return next ? { href: next.href, label: `${next.label} 펴기` } : { href: "/", label: "표지로" };
}
