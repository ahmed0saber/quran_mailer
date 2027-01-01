import Link from 'next/link'
import DynamicMessage from './components/DynamicMessage'

export default function Success() {
    return (
        <main className="on-indigo message-page">
            <span className="rosette" aria-hidden="true">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="m5 12.5 4.5 4.5L19 7.5" />
                </svg>
            </span>
            <h1>تمت العملية بنجاح</h1>
            <DynamicMessage />
            <Link href="/" className="btn">
                العودة إلى الصفحة الرئيسية
            </Link>
        </main>
    )
}
