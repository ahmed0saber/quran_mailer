import Link from "next/link"
import FormPage from "@/app/components/layout/FormPage"
import SubscribeForm from "@/app/components/forms/SubscribeForm"

export const metadata = { title: "اشترك الآن | ذكرني بالقرآن" }

export default function Subscribe() {
    return (
        <FormPage
            title="اشترك الآن"
            lead="ستتلقى رسالة كل يوم عبر بريدك الإلكتروني، تحمل آية من القرآن مع تفسيرها وحديثًا نبويًا، أو الآية مع ترجمة معانيها إذا اخترت لغة أخرى."
            note="الخدمة مجانية، ويمكنك إلغاء الاشتراك من أي رسالة تصلك."
        >
            <SubscribeForm />
            <p>
                مشترك بالفعل؟{" "}
                <Link className="text-link" href="/preferences">غيّر لغة رسائلك</Link>
            </p>
        </FormPage>
    )
}
