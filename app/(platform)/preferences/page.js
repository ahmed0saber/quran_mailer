'use client'

import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { DEFAULT_LANGUAGE, languages } from "@/app/api/data/languages"
import { getUrlParam } from "@/utils/url"

export default function Preferences() {
    const { register, handleSubmit, formState: { isSubmitting, errors }, setError } = useForm({ defaultValues: { language: DEFAULT_LANGUAGE } })
    const [isSaved, setIsSaved] = useState(false)
    const router = useRouter()

    useEffect(() => {
        setIsSaved(getUrlParam({ param: "saved" }) === "1")
    }, [])

    async function requestPreferences(data) {
        try {
            const response = await fetch("/api/preferences-request", {
                method: "POST",
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            })
            const result = await response.json()

            if (response.ok) {
                router.push(`/success?message=${encodeURIComponent(result.message)}`)
            } else {
                setError("root", { message: result.error })
            }
        } catch (error) {
            setError("root", { message: "تعذر الاتصال بالخادم" })
        }
    }

    return (
        <main>
            <section className="container">
                <h1 className='heading-primary'>
                    لغة الرسائل
                </h1>
                {isSaved && <p className='text-primary' role="status">تم حفظ اللغة الجديدة، وستصلك بها الرسالة القادمة.</p>}
                <p className='text-primary'>
                    أدخل بريدك الإلكتروني واختر اللغة، وسنرسل لك رابطًا لتأكيد التغيير.
                </p>
                <form className="form" onSubmit={
                    isSubmitting ? (e) => e.preventDefault() : handleSubmit(requestPreferences)
                }>
                    <div className="input-container">
                        <input
                            type="email"
                            placeholder="أدخل البريد الإلكتروني"
                            aria-label="البريد الإلكتروني"
                            className="form-input"
                            {...register("email", { required: true })}
                        />
                    </div>
                    <div className="input-container">
                        <select className="form-input" aria-label="لغة الرسائل" {...register("language")}>
                            {languages.map(({ code, name }) => <option key={code} value={code}>{name}</option>)}
                        </select>
                    </div>
                    {errors.root && <p role="alert" style={{ color: '#dc2626' }}>{errors.root.message}</p>}
                    <button className={isSubmitting ? "btn-dark is-loading" : "btn-dark"}>
                        إرسال رابط التأكيد
                    </button>
                </form>
            </section>
        </main>
    )
}
