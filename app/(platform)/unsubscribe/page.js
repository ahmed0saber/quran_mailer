'use client'

import { useRouter } from "next/navigation"
import FormPage from "@/app/components/layout/FormPage"
import { useForm } from "react-hook-form"

export default function Unsubscribe() {
    const { register, handleSubmit, formState: { isSubmitting }, setError, clearErrors, formState: { errors } } = useForm()
    const router = useRouter()

    async function requestUnsubscribe(data) {
        clearErrors()
        
        try {
            const res = await fetch("/api/unsubscribe-request", {
                method: "POST",
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            })

            if (res.ok) {
                router.push('/success?message=يرجى فحص بريدك الإلكتروني للتحقق من طلب إلغاء الاشتراك في الخدمة')
            } else {
                const result = await res.json().catch(() => ({}))
                setError("root", { message: result.error || "حدث خطأ غير متوقع" })
            }
        } catch (error) {
            setError("root", { message: "تعذر الاتصال بالخادم" })
        }
    }

    return (
        <FormPage
            title="إلغاء الاشتراك"
            lead="أدخل بريدك الإلكتروني لتلقي رابط إلغاء الاشتراك في الخدمة."
        >
            <form className="form" onSubmit={
                isSubmitting ? (e) => e.preventDefault() : handleSubmit(requestUnsubscribe)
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
                {errors.root && (
                    <p role="alert" className="form-error">
                        {errors.root.message}
                    </p>
                )}
                <button className={isSubmitting ? "btn is-loading" : "btn"}>
                    طلب إلغاء الاشتراك
                </button>
            </form>
        </FormPage>
    )
}
