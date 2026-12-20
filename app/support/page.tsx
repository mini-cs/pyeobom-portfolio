import Link from "next/link";
import Chapter from "@/components/Chapter";
import profile from "@/content/profile.json";
import support from "@/content/support.json";

export default function Page() {
  return (
    <Chapter href="/support" lead={support.lead}>
      <h2>{support.aboutTitle}</h2>
      <p className="person">{profile.name}</p>
      {support.about.map((p) => (
        <p key={p}>{p}</p>
      ))}

      <h2>{support.toolsTitle}</h2>
      {support.tools.map((p) => (
        <p key={p}>{p}</p>
      ))}

      <h2>{support.aiTitle}</h2>
      <ul>
        {support.ai.map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ul>
      <p>
        <Link href={support.aiLink.href}>{support.aiLink.text}</Link>
      </p>

      <h2>{support.contactTitle}</h2>
      <p>
        <span className="note-label">{support.contactLabels.email}</span>{" "}
        <a href={`mailto:${profile.email}`}>{profile.email}</a>
      </p>
      <p>
        <span className="note-label">{support.contactLabels.github}</span>{" "}
        <a href={profile.github}>{profile.github}</a>
      </p>
    </Chapter>
  );
}
