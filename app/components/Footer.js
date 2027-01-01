import Link from "next/link";

export default function Footer() {
    return (
        <footer className="footer">
            <p>
                المحتوى الإسلامي فى قسم استكشف متاح من خلال
                <Link href="/partners">
                    شركائنا
                </Link>
            </p>
            <p>
                تم إنشاء الموقع بواسطة
                <a href="https://ahmed0saber-posts.onrender.com" target="_blank">
                    أحمد صابر
                </a>
            </p>
            <p>
                هذا الموقع من المشاريع مفتوحة المصدر ، يمكنك المساهمة فى تطويره من خلال
                <a href="https://github.com/ahmed0saber/quran_mailer" target="_blank">
                    هذا الرابط
                </a>
            </p>
            <p>
                يمكنك متابعتنا عبر
                <a href="https://www.linkedin.com/company/quran-mailer/" target="_blank">
                    منصة لينكدان
                </a>
            </p>
        </footer>
    )
}