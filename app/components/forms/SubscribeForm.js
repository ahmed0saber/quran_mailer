'use client'

import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { DEFAULT_LANGUAGE, languages } from "@/app/api/data/languages"

const SUCCESS_MESSAGE = "يرجي فحص البريد الالكتروني خاصتك للتحقق من صلاحيته و اتمام عملية الاشتراك فى هذه الخدمة"

export default function SubscribeForm({ className = "" }) {
    const { register, handleSubmit, formState: { isSubmitting, errors }, setError } = useForm({ defaultValues: { language: DEFAULT_LANGUAGE } })
    const router = useRouter()

    async function subscribeByEmail(data) {
        try {
            const response = await fetch("/api/subscribe", {
                method: "POST",
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            })
            if (!response.ok) {
                throw new Error(`Status ${response.status}`)
            }

            router.push(`/success?message=${encodeURIComponent(SUCCESS_MESSAGE)}`)
        } catch (error) {
            console.error("Subscribe error:", error)
            setError("root", { message: "تعذر إتمام الاشتراك. حاول مرة أخرى بعد قليل." })
        }
    }

    return (
        <form className={`form ${className}`} onSubmit={
            isSubmitting ? (e) => e.preventDefault() : handleSubmit(subscribeByEmail)
        }>
            <label className="field">
                <span>البريد الالكترونى</span>
                <input
                    type="email"
                    autoComplete="email"
                    className="form-input"
                    required
                    placeholder="example@email.com"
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
            <button className={isSubmitting ? "btn is-loading" : "btn"}>اشترك الان</button>
        </form>
    )
}
