export interface ReadingEntry {
    id: number;
    title: string;
    author: string;
    pages: number;
    startDate: string;            // ✅ ДОДАНО
    finishDate: string | null;    // ✅ ДОДАНО (може бути null)
    status: 'Планую' | 'Читаю' | 'Прочитано';
    rating: number;
}
