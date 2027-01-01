import recitation from "@/app/api/data/recitation"
import { getAyahAudioUrl } from "@/app/api/utils/content/audio"
import styles from "./style.module.css"

// Shows nothing until the recitation is switched on in app/api/data/recitation.js
export default function Recitation({ surah, ayah }) {
    const audioUrl = getAyahAudioUrl({ source: recitation, surah, ayah })
    if (!audioUrl) {
        return null
    }

    return (
        <div>
            <audio key={audioUrl} className={styles.audio} controls preload="none" src={audioUrl} />
            <p className={styles.muted}>
                تلاوة: <bdi>{recitation.reciter}</bdi>،{" "}
                <a className={styles.link} href={recitation.url} target="_blank" rel="noopener">الناشر: {recitation.publisher}</a>
            </p>
        </div>
    )
}
