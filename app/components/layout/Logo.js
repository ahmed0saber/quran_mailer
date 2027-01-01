import Link from "next/link"
import styles from "./style.module.css"

export default function Logo() {
    return (
        <Link href="/" className={styles.logo}>
            <span className={`rosette ${styles.logoMark}`} aria-hidden="true" />
            ذكرنى بالقرآن
        </Link>
    )
}
