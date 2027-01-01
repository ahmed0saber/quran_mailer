'use client'

import { useEffect, useState } from 'react';
import { removeBasmala } from '@/app/api/utils/content/ayah-text';
import contentStyles from '../content/style.module.css';
import normalizeArabic from './arabic-normalizer';
import Ayah from './components/Ayah';
import TafsirPanel from './components/TafsirPanel';
import './style.css';

const BASMALA = "بِسۡمِ ٱللَّهِ ٱلرَّحۡمَـٰنِ ٱلرَّحِیمِ";

// The basmala is an ayah of the first surah, and the ninth surah starts without it
const hasBasmalaLine = (surah) => surah !== 1 && surah !== 9;

export default function QuranSection() {
    const [surahs, setSurahs] = useState([]);
    const [selectedSurah, setSelectedSurah] = useState(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedAyah, setSelectedAyah] = useState(null);
    const [sourceKey, setSourceKey] = useState("arabic_moyassar");

    useEffect(() => {
        const fetchSurahs = async () => {
            try {
                const response = await fetch("/api/surahs");
                const data = await response.json();
                setSurahs(data);
            } catch (error) {
                console.error("Error fetching surahs:", error);
            }
        };

        fetchSurahs();
    }, []);

    const handleSurahClick = async (index) => {
        const SURAH_API_ENDPOINT = `/api/surah-ayahs/${index + 1}`;
        try {
            const response = await fetch(SURAH_API_ENDPOINT);
            const data = await response.json();

            if (index > 0) {
                data.ayahs[0].text = data.ayahs[0].text.replace("بِسۡمِ ٱللَّهِ ٱلرَّحۡمَـٰنِ ٱلرَّحِیمِ ", "")
            }

            document.body.classList.add("no-scroll");
            setSelectedSurah({ ...data, number: index + 1 });
        } catch (error) {
            console.error("Error fetching surah details:", error);
        }
    };

    const closePopup = () => {
        setSelectedSurah(null);
        setSelectedAyah(null);
        document.body.classList.remove("no-scroll");
    };

    // Opens the tafsir when an ayah is highlighted, and closes it when that ayah is clicked again
    const handleAyahHighlight = ({ ayah, isHighlighted, element }) => {
        if (isHighlighted) {
            setSelectedAyah(ayah);
            // Wait for the panel to open, then move the ayah out from under it
            requestAnimationFrame(() => element.scrollIntoView({ block: "nearest" }));
        } else {
            setSelectedAyah(null);
        }
    };

    useEffect(() => {
        const closeOnEscape = (e) => e.key === "Escape" && closePopup();
        window.addEventListener("keydown", closeOnEscape);

        return () => {
            window.removeEventListener("keydown", closeOnEscape);
            closePopup();
        };
    }, [])

    return (
        <div className="quran-section">
            <label className="field quran-search">
                <span>ابحث باسم السورة</span>
                <input
                    type='search'
                    name='search'
                    className='form-input'
                    placeholder='مثال: الكهف'
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
            </label>
            <ol className={contentStyles.surahIndex}>
                {surahs.map((surah, index) => (
                    normalizeArabic(surah.name).includes(normalizeArabic(searchQuery)) && (
                        <li key={surah.number}>
                            <button type="button" className={contentStyles.surahLink} onClick={() => handleSurahClick(index)}>
                                <span className="rosette">{surah.number}</span>
                                {surah.name}
                            </button>
                        </li>
                    )
                ))}
            </ol>
            <div
                role="dialog"
                aria-modal="true"
                aria-label={selectedSurah?.name}
                className={["on-indigo quran-section-popup", selectedSurah && "active", selectedAyah && "has-panel"].filter(Boolean).join(" ")}
            >
                {selectedSurah && (
                    <>
                        <div className="reader-bar">
                            <div className="container">
                                <button type="button" autoFocus onClick={closePopup}>إغلاق</button>
                                <p>{selectedSurah.name}</p>
                                <button type="button" onClick={() => window.print()}>طباعة</button>
                            </div>
                        </div>
                        <div className="popup-content">
                            <div className="surah-name">
                                <h2>{selectedSurah.name}</h2>
                                <div className="beads" />
                                {hasBasmalaLine(selectedSurah.number) && <p>{BASMALA}</p>}
                            </div>
                            {selectedSurah.ayahs.map(ayah => <Ayah key={ayah.numberInSurah} ayah={ayah} isSelected={ayah.numberInSurah === selectedAyah} onHighlight={handleAyahHighlight} />)}
                        </div>
                    </>
                )}
            </div>
            {selectedSurah && selectedAyah && (
                <TafsirPanel
                    surah={selectedSurah.number}
                    ayah={selectedAyah}
                    sourceKey={sourceKey}
                    onSourceChange={setSourceKey}
                    onClose={() => setSelectedAyah(null)}
                />
            )}
        </div>
    )
}
