import styles from "./style.module.css"

// The indigo opening of a page. "isScripture" sets the name of a surah in the script of the Quran text.
export default function PageHeader({ title, lead, isScripture = false, children }) {
    return (
        <header className={`on-indigo ${styles.pageHeader}`}>
            <div className={`container ${styles.pageHeaderContent}`}>
                <h1 className={isScripture ? styles.scriptureTitle : undefined}>{title}</h1>
                {lead && <p className={styles.lead}>{lead}</p>}
                {children}
            </div>
            <div className="beads" />
        </header>
    )
}
