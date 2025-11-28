// src/utils/storage.ts
import { ReadingEntry } from '../types/models.js';

const STORAGE_KEY = 'readingLogEntries';

/** Отримує записи з LocalStorage */
export const getEntries = (): ReadingEntry[] => {
    try {
        const data = localStorage.getItem(STORAGE_KEY);
        // Повертаємо десеріалізований об'єкт або порожній масив
        return data ? JSON.parse(data) : [];
    } catch (e) {
        console.error("Помилка відновлення даних із LocalStorage", e);
        return [];
    }
};

/** Зберігає записи у LocalStorage */
export const saveEntries = (entries: ReadingEntry[]): void => {
    try {
        // Серіалізуємо об'єкт у рядок для зберігання
        localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch (e) {
        console.error("Помилка збереження даних у LocalStorage", e);
    }
};

/**
 * Експортує записи у форматі CSV.
 * @param entries Масив об'єктів ReadingEntry.
 * @param filename Назва файлу для завантаження.
 */
export const exportToCsv = (entries: ReadingEntry[], filename: string = 'reading_log.csv'): void => {
    if (!entries || entries.length === 0) {
        alert("Немає даних для експорту.");
        return;
    }

    // Отримуємо заголовки (всі ключі, окрім 'id')
    const headers = ['title', 'author', 'pages', 'rating', 'startDate', 'finishDate', 'status'];
    const csvHeader = headers.join(',');

    // Створюємо рядки даних
    const csvRows = entries.map(entry => {
        return headers.map(header => {
            const value = entry[header as keyof ReadingEntry] as string | number | null;
            let finalValue = String(value === null ? '' : value);
            
            // Замінюємо подвійні лапки всередині рядка на подвійні лапки і обрамляємо лапками
            if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
                 finalValue = `"${value.replace(/"/g, '""')}"`;
            }
            return finalValue;
        }).join(',');
    });

    // Об'єднуємо заголовок та рядки
    const csvString = [csvHeader, ...csvRows].join('\n');

    // Створюємо об'єкт Blob та посилання для завантаження
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    
    // Додаємо підтримку для завантаження
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
};