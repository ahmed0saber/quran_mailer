'use client'

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"
import Logo from "./Logo"
import styles from "./style.module.css"

const links = [
    { href: "/", title: "الرئيسية" },
    { href: "/explore", title: "استكشف" },
    { href: "/partners", title: "شركاؤنا" },
    { href: "/contact", title: "تواصل معنا" },
]

export default function Navbar() {
    const pathname = usePathname()
    const [isOpen, setIsOpen] = useState(false)

    useEffect(() => {
        setIsOpen(false)
    }, [pathname])

    useEffect(() => {
        const closeOnEscape = (e) => e.key === "Escape" && setIsOpen(false)
        document.body.classList.toggle("no-scroll", isOpen)
        window.addEventListener("keydown", closeOnEscape)

        return () => {
            document.body.classList.remove("no-scroll")
            window.removeEventListener("keydown", closeOnEscape)
        }
    }, [isOpen])

    return (
        <header className={`on-indigo navbar ${styles.navbar}`}>
            <div className={`container ${styles.navbarContent}`}>
                <Logo />
                <button
                    type="button"
                    className={styles.menuButton}
                    aria-expanded={isOpen}
                    aria-controls="main-menu"
                    onClick={() => setIsOpen(!isOpen)}
                >
                    {isOpen ? "إغلاق" : "القائمة"}
                </button>
                <nav id="main-menu" className={`${styles.menu} ${isOpen ? styles.menuOpen : ""}`} aria-label="القائمة الرئيسية">
                    {links.map(({ href, title }) => (
                        <Link key={href} href={href} className={styles.menuLink} aria-current={pathname === href ? "page" : undefined}>
                            {title}
                        </Link>
                    ))}
                    <Link href="/subscribe" className={`btn ${styles.menuAction}`}>اشترك الآن</Link>
                </nav>
            </div>
        </header>
    )
}
