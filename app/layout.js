import { Amiri, IBM_Plex_Sans_Arabic, Noto_Nastaliq_Urdu, Reem_Kufi } from "next/font/google";
import { getBaseUrl } from "./api/utils/email/layout";
import "./globals.css";

// Headings: a Kufic face, after the script of the Blue Quran
const display = Reem_Kufi({ subsets: ["arabic", "latin"], variable: "--font-display", display: "swap" });
const text = IBM_Plex_Sans_Arabic({ subsets: ["arabic", "latin"], weight: ["400", "500", "600"], variable: "--font-text", display: "swap" });
// Quran and hadith texts
const scripture = Amiri({ subsets: ["arabic", "latin"], weight: ["400", "700"], variable: "--font-scripture", display: "swap" });
const urdu = Noto_Nastaliq_Urdu({ subsets: ["arabic"], variable: "--font-urdu", display: "swap", preload: false });

// The shared image is opengraph-image.jpg, made by "npm run render:og"
export const metadata = {
  metadataBase: new URL(getBaseUrl()),
  openGraph: { type: "website", siteName: "ذكرنى بالقرآن", locale: "ar" },
  twitter: { card: "summary_large_image" },
};

export const viewport = { themeColor: "#101b45" };

export default function RootLayout({ children }) {
  return (
    <html lang="ar" dir="rtl" className={[display, text, scripture, urdu].map((font) => font.variable).join(" ")}>
      <body>{children}</body>
    </html>
  );
}
