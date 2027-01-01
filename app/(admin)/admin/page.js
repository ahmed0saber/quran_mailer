'use client'

import FormPage from '@/app/components/layout/FormPage'
import { getSession, setSession } from '@/utils/session-storage'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'

export default function page() {
    const { register, handleSubmit, formState: { isSubmitting } } = useForm()
    const router = useRouter()

    useEffect(() => {
        const user = getSession({ key: "current-user", defaultValue: null })

        if (user) {
            return router.push("/admin/home")
        }
    }, [])

    async function loginAsAdmin({ username, password } = {}) {
        const res = await fetch("/api/admin/login", {
            headers: {
                "Authorization": `Basic ${username}:${password}`
            }
        })

        if (res.ok) {
            setSession({
                key: "current-user",
                value: {
                    username,
                    password
                }
            })
            router.push("/admin/home")
        } else {
            if (res.status === 401) {
                alert("البيانات المدخلة غير صحيحة")
            } else {
                alert("حدث خطأ ما، يرجى إعادة المحاولة لاحقًا")
            }
        }
    }

    return (
        <FormPage title="لوحة التحكم" lead="سجّل الدخول باسم المستخدم وكلمة المرور الخاصة بك.">
            <form className="form" onSubmit={
                isSubmitting ? (e) => e.preventDefault() : handleSubmit(loginAsAdmin)
            }>
                <label className="field">
                    <span>اسم المستخدم</span>
                    <input
                        type='text'
                        autoComplete='username'
                        className='form-input'
                        placeholder='أدخل اسم المستخدم'
                        {...register("username", { required: true })}
                    />
                </label>
                <label className="field">
                    <span>كلمة المرور</span>
                    <input
                        type='password'
                        autoComplete='current-password'
                        className='form-input'
                        placeholder='أدخل كلمة المرور'
                        {...register("password", { required: true })}
                    />
                </label>
                <button className={isSubmitting ? "btn is-loading" : "btn"}>
                    تسجيل الدخول
                </button>
            </form>
        </FormPage>
    )
}
