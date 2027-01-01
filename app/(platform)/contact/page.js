'use client'

import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import FormPage from "@/app/components/layout/FormPage"
import { useForm } from "react-hook-form"
import { getUrlParam } from '@/utils/url'

export default function Contact() {
    const { register, handleSubmit, setValue, formState: { isSubmitting } } = useForm()
    const router = useRouter()

    // "Report an error" links say which page the error is on
    useEffect(() => {
        const reference = getUrlParam({ param: "ref", defaultValue: "" })
        if (/^\/[\w/#-]{1,100}$/.test(reference)) {
            setValue("message", `بلاغ عن خطأ في المحتوى\nالصفحة: ${window.location.origin}${reference}\nالخطأ: `)
        }
    }, [setValue])

    async function sendContactDetails(data) {
        await fetch("/api/contact", {
            method: "POST",
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        })

        router.push("/success")
    }

    return (
        <FormPage
            title="تواصل معنا"
            lead="يسرنا أن نقرأ رأيك أو سؤالك أو بلاغك عن خطأ في أي نص."
        >
            <form className="form" onSubmit={
                isSubmitting ? (e) => e.preventDefault() : handleSubmit(sendContactDetails)
            }>
                <label className="field">
                    <span>الاسم بالكامل</span>
                    <input
                        type="text"
                        className='form-input'
                        placeholder="أدخل اسمك"
                        required
                        {...register("username", { required: true })}
                    />
                </label>
                <label className="field">
                    <span>البريد الإلكتروني</span>
                    <input
                        type="email"
                        className='form-input'
                        placeholder="example@email.com"
                        required
                        {...register("email", { required: true })}
                    />
                </label>
                <label className="field">
                    <span>ما الذي ترغب في إخبارنا به؟</span>
                    <textarea
                        className='form-input form-textarea'
                        placeholder="اكتب رسالتك هنا..."
                        required
                        {...register("message", { required: true })}
                    ></textarea>
                </label>
                <button className={isSubmitting ? "btn is-loading" : "btn"}>
                    إرسال
                </button>
            </form>
        </FormPage>
    )
}
