import Link from "next/link";

export const metadata = { title: "الصفحة غير موجودة | ذكرني بالقرآن" };

export default function NotFound() {
  return (
    <main className="on-indigo message-page">
      <span className="rosette" aria-hidden="true">404</span>
      <h1>هذه الصفحة غير موجودة</h1>
      <p>قد يكون الرابط قديمًا أو به خطأ في الكتابة.</p>
      <Link href="/" className="btn">
        العودة إلى الصفحة الرئيسية
      </Link>
    </main>
  );
}
