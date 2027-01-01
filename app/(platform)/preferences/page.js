'use client'

import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import FormPage from "@/app/components/layout/FormPage"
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
        <FormPage
            title="لغة الرسائل"
            lead="أدخل بريدك الإلكتروني واختر اللغة، وسنرسل لك رابطًا لتأكيد التغيير."
        >
            {isSaved && <p role="status"><strong>تم حفظ اللغة الجديدة، وستصلك بها الرسالة القادمة.</strong></p>}
            <form className="form" onSubmit={
                isSubmitting ? (e) => e.preventDefault() : handleSubmit(requestPreferences)
            }>
                <label className="field">
                    <span>البريد الإلكتروني</span>
                    <input
                        type="email"
                        className="form-input"
                        placeholder="example@email.com"
                        required
                        {...register("email", { required: true })}
                    />
                </label>
                <label className="field">
                    <span>لغة الرسائل</span>
                    <select className="form-input" {...register("language")}>
                        {languages.map(({ code, name }) => <option key={code} value={code}>{name}</option>)}
                    </select>
                </label>
                {errors.root && <p role="alert" className="form-error">{errors.root.message}</p>}
                <button className={isSubmitting ? "btn is-loading" : "btn"}>
                    إرسال رابط التأكيد
                </button>
            </form>
        </FormPage>
    )
}
