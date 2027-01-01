import styles from "./style.module.css"

// A page split between the indigo side, which says what the form is for, and the form itself
export default function FormPage({ title, lead, note, children }) {
    return (
        <main className={styles.formPage}>
            <div className={`on-indigo ${styles.formIntro}`}>
                <h1>{title}</h1>
                <p className={styles.lead}>{lead}</p>
                {note && <p className={styles.formNote}>{note}</p>}
            </div>
            <div className={styles.formBody}>{children}</div>
        </main>
    )
}
