'use client'

import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { useForm } from "react-hook-form"
import { getUrlParam } from '@/utils/url'

export default function Contact() {
    const { register, handleSubmit, setValue, formState: { isSubmitting } } = useForm()
    const router = useRouter()

    // "Report an error" links say which page the error is on
    useEffect(() => {
        const reference = getUrlParam({ param: "ref", defaultValue: "" })
        if (/^\/[\w/#-]{1,100}$/.test(reference)) {
            setValue("message", `بلاغ عن خطأ فى المحتوى\nالصفحة: ${window.location.origin}${reference}\nالخطأ: `)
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
        <main>
            <section className="container">
                <h1 className='heading-primary'>
                    تواصل معنا
                </h1>
                <p className='text-primary'>
                    يسرنا تواصلكم معنا من خلال النموذج التالي عند الرغبة فى اخبارنا اى شئ يخص هذا الموقع الالكترونى
                </p>
                <form className="form" onSubmit={
                    isSubmitting ? (e) => e.preventDefault() : handleSubmit(sendContactDetails)
                }>
                    <div className="input-container">
                        <input
                            type="text"
                            placeholder="ادخل الاسم بالكامل"
                            className='form-input'
                            {...register("username", { required: true })}
                        />
                    </div>
                    <div className="input-container">
                        <input
                            type="email"
                            placeholder="ادخل البريد الالكترونى"
                            className='form-input'
                            {...register("email", { required: true })}
                        />
                    </div>
                    <div className="input-container">
                        <textarea
                            placeholder="ما الذى ترغب فى اخبارنا به؟"
                            className='form-input form-textarea'
                            {...register("message", { required: true })}
                        ></textarea>
                    </div>
                    <button className={isSubmitting ? "btn-dark is-loading" : "btn-dark"}>
                        ارسال
                    </button>
                </form>
            </section>
        </main>
    )
}
