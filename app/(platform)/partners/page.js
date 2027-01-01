import Link from "next/link"
import contentSources from "@/app/api/data/content-sources.json"
import partners from "@/app/api/data/partners"
import styles from "@/app/components/content/style.module.css"
import PageHeader from "@/app/components/layout/PageHeader"

export const metadata = {
    title: "شركاؤنا | ذكرنى بالقرآن",
    description: "الجهات التي تتيح المحتوى الذي نعرضه فى خدمة ذكرنى بالقرآن.",
}

export default function Partners() {
    const publishers = contentSources.quranenc.filter(({ creditTo }) => creditTo === "publisher")

    return (
        <main>
            <PageHeader title="شركاؤنا" lead="جزى الله خيرًا كل من أتاح هذا المحتوى ليصل إليكم مجانًا." />
            <section className={`container ${styles.page}`}>
                {partners.map(partner => (
                    <article key={partner.name} className={styles.articleBody}>
                        <h2 className={styles.partnerName}>
                            <a href={partner.url} target="_blank" rel="noopener"><bdi>{partner.name}</bdi></a>
                        </h2>
                        <p className={styles.text}>
                            <a className="text-link" href={partner.organizationUrl} target="_blank" rel="noopener">{partner.organization}</a>
                            {". "}{partner.description}
                        </p>
                        <ul className={styles.entries}>
                            {partner.projects.map(project => (
                                <li key={project.name}>
                                    <h3>
                                        <a href={project.url} target="_blank" rel="noopener"><bdi>{project.name}</bdi></a>
                                    </h3>
                                    <div className={styles.entryBody}>
                                        <p className={styles.text}>{project.description}</p>
                                        <p>
                                            نستخدمه فى:{" "}
                                            {project.usedIn.map(({ title, href }, index) => (
                                                <span key={href}>
                                                    {index > 0 && "، "}
                                                    <Link className="text-link" href={href}>{title}</Link>
                                                </span>
                                            ))}
                                        </p>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </article>
                ))}

                {publishers.length > 0 && (
                    <div className={styles.articleBody}>
                        <h2>ناشرو التفاسير</h2>
                        <ul className={styles.entries}>
                            {publishers.map(({ key, title, publisher, version, url }) => (
                                <li key={key}>
                                    <h3>{publisher}</h3>
                                    <p>
                                        <a className="text-link" href={url} target="_blank" rel="noopener">{title}</a>، الإصدار <bdi>{version}</bdi>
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
