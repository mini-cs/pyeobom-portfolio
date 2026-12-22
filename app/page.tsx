import Image from "next/image";
import Link from "next/link";
import CoverFigures from "@/components/CoverFigures";
import IPhoneFrame from "@/components/IPhoneFrame";
import PageEnd from "@/components/PageEnd";
import SearchSceneVideo, { SearchScene, VideoToggle } from "@/components/SearchSceneVideo";
import cover from "@/content/cover.json";
import profile from "@/content/profile.json";
import pyeobom from "@/content/pyeobom.json";
import styles from "./page.module.css";

const strengths = [
  "설명서를 찾아 답하는 AI 서비스 운영",
  "로그인과 요청 권한을 DB에서 지키는 백엔드",
  "재현해서 원인을 찾는 테스트",
];

// The big lines of the case page, as they are.
const summary = [pyeobom.problem, pyeobom.role, pyeobom.process, pyeobom.lessons];

export default function Home() {
  return (
    <>
      <main className={styles.cover}>
        <div className={styles.top}>
          <div className={styles.intro}>
            <p className={styles.name}>{profile.name}</p>
            <h1 className={styles.hero}>
              답보다 근거를
              <br />
              먼저 확인하는 개발자
            </h1>
          </div>
          <div className={styles.side}>
            <ul className={styles.strengths}>
              {strengths.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
            <Link className={styles.button} href="/pyeobom">
              펴봄 설명서 펴기
            </Link>
          </div>
        </div>
        <section className={styles.panel} aria-label="펴봄">
          <SearchScene>
            <div className={styles.panelHead}>
              <span className={styles.service}>
                <span className={styles.dot} role="img" aria-label="운영 중" />
                펴봄
              </span>
              <span className={styles.actions}>
                <VideoToggle className={styles.toggle} />
                <a className={styles.link} href="https://pyeobom.help">
                  pyeobom.help
                </a>
              </span>
            </div>
            <div className={styles.show}>
              <CoverFigures figures={cover.figures} />
              <div className={styles.phones}>
                <IPhoneFrame className={styles.left}>
                  <Image src="/media/pyeobom-home.jpg" alt="펴봄 첫 화면" width={750} height={1624} />
                </IPhoneFrame>
                <IPhoneFrame className={styles.right}>
                  <SearchSceneVideo />
                </IPhoneFrame>
              </div>
            </div>
            <dl className="cover-summary">
              {summary.map((s) => (
                <div key={s.title}>
                  <dt>{s.title}</dt>
                  <dd>{s.lead}</dd>
                </div>
              ))}
            </dl>
          </SearchScene>
        </section>
      </main>
      <PageEnd action={{ href: "/pyeobom", label: "펴봄 설명서 펴기" }} />
    </>
  );
}
