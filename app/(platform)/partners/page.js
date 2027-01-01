import Link from "next/link"
import contentSources from "@/app/api/data/content-sources.json"
import partners from "@/app/api/data/partners"
import styles from "@/app/components/content/style.module.css"

export const metadata = {
    title: "شركاؤنا | ذكرنى بالقرآن",
    description: "الجهات التي تتيح المحتوى الذي نعرضه فى خدمة ذكرنى بالقرآن.",
}

export default function Partners() {
    const publishers = contentSources.quranenc.filter(({ creditTo }) => creditTo === "publisher")

    return (
        <main>
            <section className={`container ${styles.page}`}>
                <h1 className="heading-primary">شركاؤنا</h1>
                <p className="text-primary">جزى الله خيرًا كل من أتاح هذا المحتوى ليصل إليكم مجانًا.</p>

                {partners.map(partner => (
                    <article key={partner.name} className={styles.list}>
                        <h2>
                            <a className={styles.link} href={partner.url} target="_blank" rel="noopener"><bdi>{partner.name}</bdi></a>
                        </h2>
                        <p className={styles.text}>
                            <a className={styles.link} href={partner.organizationUrl} target="_blank" rel="noopener">{partner.organization}</a>
                            {". "}{partner.description}
                        </p>
                        <ul className={styles.grid}>
                            {partner.projects.map(project => (
                                <li key={project.name} className={styles.card}>
                                    <h3>
                                        <a className={styles.link} href={project.url} target="_blank" rel="noopener"><bdi>{project.name}</bdi></a>
                                    </h3>
                                    <p>{project.description}</p>
                                    <p>
                                        نستخدمه فى:{" "}
                                        {project.usedIn.map(({ title, href }, index) => (
                                            <span key={href}>
                                                {index > 0 && "، "}
                                                <Link className={styles.link} href={href}>{title}</Link>
                                            </span>
                                        ))}
                                    </p>
                                </li>
                            ))}
                        </ul>
                    </article>
                ))}

                {publishers.length > 0 && (
                    <div className={styles.list}>
                        <h2>ناشرو التفاسير</h2>
                        <ul className={styles.grid}>
                            {publishers.map(({ key, title, publisher, version, url }) => (
                                <li key={key} className={styles.card}>
                                    <h3>{publisher}</h3>
                                    <p>
                                        <a className={styles.link} href={url} target="_blank" rel="noopener">{title}</a>، الإصدار <bdi>{version}</bdi>
                                    </p>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}

                <p className={styles.muted}>
                    ذكر هذه الجهات هنا لبيان مصدر المحتوى، ولا يعني أنها راجعت هذا الموقع أو اعتمدته.
                </p>
            </section>
        </main>
    )
}
