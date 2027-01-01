'use client'

import { useEffect, useRef, useState } from 'react';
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
    // The reader opens as soon as a surah is clicked, and "ayahs" are added once they are loaded
    const [selectedSurah, setSelectedSurah] = useState(null);
    const surahRequest = useRef(null);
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
        const surah = { number: index + 1, name: surahs[index].name };
        const request = new AbortController();
        surahRequest.current?.abort();
        surahRequest.current = request;

        document.body.classList.add("no-scroll");
        setSelectedSurah(surah);

        try {
            const response = await fetch(SURAH_API_ENDPOINT, { signal: request.signal });
            if (!response.ok) {
                throw new Error(`Unexpected status: ${response.status}`);
            }
            const data = await response.json();

            if (index > 0) {
                data.ayahs[0].text = data.ayahs[0].text.replace("بِسۡمِ ٱللَّهِ ٱلرَّحۡمَـٰنِ ٱلرَّحِیمِ ", "")
            }

            if (!request.signal.aborted) {
                setSelectedSurah({ ...data, number: index + 1 });
            }
        } catch (error) {
            // The reader was closed before the surah was loaded
            if (request.signal.aborted) return;

            console.error("Error fetching surah details:", error);
            setSelectedSurah({ ...surah, hasError: true });
        }
    };

    const closePopup = () => {
        surahRequest.current?.abort();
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
                                <button type="button" disabled={!selectedSurah.ayahs} onClick={() => window.print()}>طباعة</button>
                            </div>
                        </div>
                        {selectedSurah.ayahs ? (
                            <div className="popup-content">
                                <div className="surah-name">
                                    <h2>{selectedSurah.name}</h2>
                                    <div className="beads" />
                                    {hasBasmalaLine(selectedSurah.number) && <p>{BASMALA}</p>}
                                </div>
                                {selectedSurah.ayahs.map(ayah => <Ayah key={ayah.numberInSurah} ayah={ayah} isSelected={ayah.numberInSurah === selectedAyah} onHighlight={handleAyahHighlight} />)}
                            </div>
                        ) : selectedSurah.hasError ? (
                            <div className="reader-message" role="alert">
                                <p>تعذر تحميل السورة. تحقق من اتصالك بالإنترنت ثم حاول مرة أخرى.</p>
                                <button type="button" className="btn" onClick={() => handleSurahClick(selectedSurah.number - 1)}>إعادة المحاولة</button>
                            </div>
                        ) : (
                            <div className="reader-message component-loader" role="status">
                                <div />
                                <p>جارٍ تحميل السورة...</p>
                            </div>
                        )}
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
