"use client";

import { useState } from "react";
import { ISLAMHOUSE_SOURCE } from "@/app/api/data/partners";
import { getCredit } from "@/app/api/utils/content/credits";
import { escapeHtml } from "@/app/api/utils/content/escape-html";
import { libraryTypes } from "@/app/api/utils/content/islamhouse";
import styles from "./style.module.css";

// The credit goes into the message with the item, as our partner asked.
// Broadcast messages may contain HTML, so the partner's texts are escaped here.
const formatItem = ({ title, authors, url }) => {
  const { sourceLabel, sourceName, partnerName } = getCredit(ISLAMHOUSE_SOURCE);

  return [
    escapeHtml(title),
    escapeHtml(authors.join("، ")),
    escapeHtml(url),
    `${sourceLabel}: ${sourceName}`,
    `أُتيح هذا المحتوى من خلال شريكنا ${partnerName}: ${window.location.origin}/partners`,
  ]
    .filter(Boolean)
    .join("\n");
};

export default function LibraryPicker({ authorization, onInsert }) {
  const [type, setType] = useState(libraryTypes[0].key);
  const [library, setLibrary] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const loadItems = async ({ type, page }) => {
    setIsLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/admin/library?type=${type}&page=${page}`, {
        headers: { Authorization: authorization },
      });
      if (!res.ok) {
        throw new Error(`Status ${res.status}`);
      }
      setLibrary(await res.json());
    } catch (error) {
      console.error("Library fetch error:", error);
      setLibrary(null);
      setError("تعذر تحميل المكتبة الآن");
    } finally {
      setIsLoading(false);
    }
  };

  const openPage = (page) => loadItems({ type, page });

  const handleToggle = (e) => {
    if (e.currentTarget.open && !library && !isLoading) {
      openPage(1);
    }
  };

  const handleTypeChange = (e) => {
    setType(e.target.value);
    loadItems({ type: e.target.value, page: 1 });
  };

  return (
    <details className={styles.picker} onToggle={handleToggle}>
      <summary>إضافة مادة من مكتبة IslamHouse.com</summary>
      <select
        className={styles.input}
        aria-label="نوع المادة"
        value={type}
        onChange={handleTypeChange}
        disabled={isLoading}
      >
        {libraryTypes.map(({ key, title }) => (
          <option key={key} value={key}>
            {title}
          </option>
        ))}
      </select>
      {isLoading && <p role="status">جارٍ التحميل...</p>}
      {error && <p role="alert">{error}</p>}
      {library && !isLoading && (
        <>
          <ul className={styles.pickerList}>
            {library.items.map((item) => (
              <li key={item.id}>
                <span>{item.title}</span>
                <button
                  type="button"
                  className={styles.pickerBtn}
                  aria-label={`إضافة ${item.title}`}
                  onClick={() => onInsert(formatItem(item))}
                >
                  إضافة
                </button>
              </li>
            ))}
          </ul>
          <div className={styles.pickerPages}>
            <button
              type="button"
              className={styles.pickerBtn}
              disabled={library.currentPage <= 1}
              onClick={() => openPage(library.currentPage - 1)}
            >
              السابق
            </button>
            <span>
              صفحة {library.currentPage} من {library.pagesCount}
            </span>
            <button
              type="button"
              className={styles.pickerBtn}
              disabled={library.currentPage >= library.pagesCount}
              onClick={() => openPage(library.currentPage + 1)}
            >
              التالي
            </button>
          </div>
        </>
      )}
    </details>
  );
}
