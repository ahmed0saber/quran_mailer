'use client'

import { useRouter } from "next/navigation"
import Link from "next/link"
import { useForm } from "react-hook-form"
import { DEFAULT_LANGUAGE, languages } from "@/app/api/data/languages"

export default function Subscribe() {
    const { register, handleSubmit, formState: { isSubmitting } } = useForm({ defaultValues: { language: DEFAULT_LANGUAGE } })
    const router = useRouter()

    async function subscribeByEmail(data) {
        await fetch("/api/subscribe", {
            method: "POST",
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        })

        router.push('/success?message=يرجي فحص البريد الالكتروني خاصتك للتحقق من صلاحيته و اتمام عملية الاشتراك فى هذه الخدمة')
    }

    return (
        <main>
            <section className="container">
                <h1 className='heading-primary'>
                    اشترك الان
                </h1>
                <p className='text-primary'>
                    بمجرد الاشتراك فى خدمتنا المجانية سوف تتلقى رسالة يوميا عبر بريدك الالكترونى، تحمل آية من القرآن مع تفسيرها وحديثًا نبويًا، أو الآية مع ترجمة معانيها إذا اخترت لغة أخرى
                </p>
                <form className="form" onSubmit={
                    isSubmitting ? (e) => e.preventDefault() : handleSubmit(subscribeByEmail)
                }>
                    <div className="input-container js-input-container">
                        <input
                            type="email"
                            placeholder="ادخل البريد الالكترونى"
                            className="form-input"
                            {...register("email", { required: true })}
                        />
                    </div>
                    <div className="input-container">
                        <select className="form-input" aria-label="لغة الرسائل" {...register("language")}>
                            {languages.map(({ code, name }) => <option key={code} value={code}>{name}</option>)}
                        </select>
                    </div>
                    <button className={isSubmitting ? "btn-dark is-loading" : "btn-dark"}>
                        اشتراك
                    </button>
                </form>
                <p className='text-primary mt-8'>
                    مشترك بالفعل؟{" "}
                    <Link href="/preferences" style={{ color: '#0062cc' }}>غيّر لغة رسائلك</Link>
                </p>
            </section>
        </main>
    )
}
