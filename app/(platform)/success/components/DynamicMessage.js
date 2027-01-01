'use client'

import { getUrlParam } from '@/utils/url'
import { useEffect, useState } from 'react'

export default function DynamicMessage() {
    const [message, setMessage] = useState("")
    const [isEmailAction, setIsEmailAction] = useState(false)

    useEffect(() => {
        const urlMessage = getUrlParam({
            param: 'message',
            defaultValue: null
        })
        
        if (urlMessage) {
            setMessage(urlMessage)
            setIsEmailAction(true)
        } else {
            setMessage('يسعدنا تواصلك معنا، تم إرسال رسالتك بنجاح.')
            setIsEmailAction(false)
        }
    }, [])

    // Prevent hydration mismatch by returning null on first render if needed, 
    // or just relying on the fact that useEffect runs after mount.
    if (!message) return null

    return (
        <>
            <p>{message}</p>
            {isEmailAction && (
                <p>إذا لم تجد الرسالة فى صندوق الوارد، فابحث عنها فى مجلد الرسائل غير المرغوب فيها (Spam).</p>
            )}
        </>
    )
}
