import { useState } from "react"
import "../style.css"

export default function Ayah({ ayah, isSelected, onHighlight }) {
    const [isHighlighted, setIsHighlighted] = useState(false)

    // Clicking a highlighted ayah whose tafsir is closed opens the tafsir again
    const toggleHighlight = (e) => {
        const willHighlight = !isHighlighted || !isSelected
        setIsHighlighted(willHighlight)
        onHighlight({ ayah: ayah.numberInSurah, isHighlighted: willHighlight, element: e.currentTarget })
    }

    const handleKeyDown = (e) => {
        if (e.key === "Enter" || e.key === " ") {
            e.preventDefault()
            toggleHighlight(e)
        }
    }

    return (
        <>
            <span
                role="button"
                tabIndex={0}
                aria-pressed={isHighlighted}
                onClick={toggleHighlight}
                onKeyDown={handleKeyDown}
                className={isHighlighted ? "ayah-text highlighted" : "ayah-text"}
            >{ayah.text.replace("\n", "")}</span>
            <span className="ayah-number">{ayah.numberInSurah}</span>
        </>
    )
}
