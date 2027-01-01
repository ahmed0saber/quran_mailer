import Footer from "../components/layout/Footer";
import Navbar from "../components/layout/Navbar";

export const metadata = {
  title: "ذكرنى بالقرآن",
  description:
    "خدمة مجانية مفتوحة المصدر ترسل إليك كل يوم آية من القرآن مع تفسيرها وحديثًا نبويًا عبر البريد الالكترونى.",
};

export default function PlatformLayout({ children }) {
  return (
    <>
      <Navbar />
      {children}
      <Footer />
    </>
  );
}
