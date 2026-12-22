import Chapter from "@/components/Chapter";
import MoreRow from "@/components/MoreRow";
import profile from "@/content/profile.json";
import support from "@/content/support.json";

export default function Page() {
  return (
    <Chapter href="/support">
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
      <ul className="more-list">
        <MoreRow href={support.aiLink.href} title={support.aiLink.text} />
      </ul>

      <h2>{support.contactTitle}</h2>
      <ul className="more-list">
        <MoreRow href={`mailto:${profile.email}`} title={support.contactLabels.email} sub={profile.email} />
        <MoreRow href={profile.github} title={support.contactLabels.github} sub={profile.github.replace("https://", "")} />
      </ul>
    </Chapter>
  );
}
