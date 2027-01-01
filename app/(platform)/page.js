import Link from "next/link";
import dynamic from "next/dynamic";
import { getHadeeth, hadeethSource } from "@/app/api/utils/content/hadeethenc";
import { getQuranSource, getSurahContent } from "@/app/api/utils/content/quranenc";
import SectionIndex from "@/app/components/content/SectionIndex";
import SourceCredit from "@/app/components/content/SourceCredit";
import SubscribeForm from "@/app/components/forms/SubscribeForm";
import styles from "./home.module.css";

const QuranSection = dynamic(
  () => import("../components/QuranSection/QuranSection"),
  {
    loading: () => (
      <div className="component-loader">
        <div></div>
      </div>
    ),
    ssr: false,
  },
);

const getAyah = async ({ source, surah, ayah }) => {
  const { name, ayahs } = await getSurahContent({ source, surah });

  return { ...ayahs[ayah - 1], surahName: name };
};

export default async function Home() {
  const source = getQuranSource("tafsir", "moyassar");
  const opening = await getAyah({ source, surah: 54, ayah: 17 });
  const sample = await getAyah({ source, surah: 13, ayah: 28 });
  const sampleHadeeth = await getHadeeth("4191");

  return (
    <main>
      <section className={`on-indigo ${styles.hero}`}>
        <div className={`container ${styles.heroContent}`}>
          <figure>
            <blockquote className={styles.heroAyah}>{opening.arabic}</blockquote>
            <figcaption>
              <Link className={styles.heroSource} href="/tafsir/moyassar/54/17">
                {opening.surahName}
                <span className="rosette">{opening.number}</span>
              </Link>
            </figcaption>
          </figure>
          <div className={styles.heroSubscribe}>
            <div>
              <h1>آية من القرآن، كل يوم في بريدك</h1>
              <p>آية مع تفسيرها وحديث نبوي، أو مع ترجمة معانيها بلغتك. مجانًا.</p>
            </div>
            <SubscribeForm className={styles.heroForm} />
          </div>
        </div>
        <div className="beads" />
      </section>

      <section className={`container ${styles.letter}`}>
        <div className={styles.letterIntro}>
          <h2>هكذا تصلك الرسالة</h2>
          <p>
            آية واحدة بنصها الكامل، يليها تفسيرها وحديث نبوي مع درجته وتخريجه. ولا
            تتكرر آية حتى تكتمل المجموعة كلها.
          </p>
          <p>
            <Link className="text-link" href="/archive">
              اقرأ الرسائل السابقة
            </Link>
          </p>
        </div>
        <article className={styles.letterSheet}>
          <div className={styles.letterAyah}>
            <p>{sample.arabic}</p>
          </div>
          <div className={styles.letterBody}>
            <h3>
              الآية {sample.number} من {sample.surahName}
            </h3>
            <p>{sample.text}</p>
            <SourceCredit source={source} reportRef="/tafsir/moyassar/13/28" />
            <div className={styles.letterHadeeth}>
              <h3>حديث اليوم</h3>
              <blockquote>{sampleHadeeth.hadeeth}</blockquote>
              <p>
                <strong>الدرجة:</strong> {sampleHadeeth.grade}
                <br />
                <strong>التخريج:</strong> {sampleHadeeth.attribution}
              </p>
              <SourceCredit source={hadeethSource} reportRef={`/hadith/${sampleHadeeth.id}`} />
            </div>
          </div>
        </article>
      </section>

      <section className={`container ${styles.section}`} id="quran">
        <h2>اقرأ القرآن</h2>
        <QuranSection />
      </section>

      <section className={`container ${styles.section}`}>
        <h2>وللمزيد</h2>
        <SectionIndex />
      </section>
    </main>
  );
}
