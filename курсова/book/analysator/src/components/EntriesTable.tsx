// src/components/EntriesTable.tsx
import React, { useState, useMemo } from 'react';
import { ReadingEntry } from '../types/models';

type SortKeys = keyof ReadingEntry | 'actions';
type SortOrder = 'asc' | 'desc';

interface EntriesTableProps {
    entries: ReadingEntry[]; // Масив книг для відображення
    onEdit: (entry: ReadingEntry) => void;
    onDelete: (id: number) => void;
}

// Функція для відображення зірочок
const displayRating = (rating: number): string => {
    if (rating === 0) return '—';
    return '⭐'.repeat(rating) + '☆'.repeat(5 - rating);
};

// Функція для відображення статусу з емодзі
const displayStatus = (status: ReadingEntry['status']): React.ReactNode => {
    switch(status) {
        case 'Планую': return <>⏳ Планую</>;
        case 'Читаю': return <>📖 Читаю</>;
        case 'Прочитано': return <>✅ Прочитано</>;
        default: return status;
    }
};

const EntriesTable: React.FC<EntriesTableProps> = ({ entries, onEdit, onDelete }) => {
    // Стан сортування (Вимога 3)
    const [sortColumn, setSortColumn] = useState<SortKeys>('id');
    const [sortOrder, setSortOrder] = useState<SortOrder>('asc');

    // Логіка сортування
    const sortedEntries = useMemo(() => {
        if (!entries.length) return [];

        const sorted = [...entries];
        
        sorted.sort((a, b) => {
            const column = sortColumn as keyof ReadingEntry;
            const aVal = a[column] as any;
            const bVal = b[column] as any;

            if (typeof aVal === 'string') {
                return sortOrder === 'asc' 
                    ? aVal.localeCompare(bVal) 
                    : bVal.localeCompare(aVal);
            }
            if (typeof aVal === 'number') {
                return sortOrder === 'asc' 
                    ? aVal - bVal 
                    : bVal - aVal;
            }
            return 0;
        });

        return sorted;
    }, [entries, sortColumn, sortOrder]);

    const handleSort = (column: SortKeys) => {
        if (column === 'actions') return; // Не сортуємо колонку дій
        
        if (column === sortColumn) {
            setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
        } else {
            setSortColumn(column);
            setSortOrder('asc');
        }
    };
    
    // Якщо немає записів, відображаємо повідомлення
    if (entries.length === 0) {
        return (
            <div className="empty-state-container">
                <p className="empty-state-text">🤷‍♀️ Немає записів. Додайте першу книгу!</p>
            </div>
        );
    }
    
    // Масив заголовків для таблиці та сортування
    const tableHeaders: { key: SortKeys; label: string }[] = [
        { key: 'title', label: 'Назва' },
        { key: 'author', label: 'Автор' },
        { key: 'pages', label: 'Сторінок' },
        { key: 'rating', label: 'Оцінка' },
        { key: 'status', label: 'Статус' },
        { key: 'actions', label: 'Дії' },
    ];


    // --- РЕНДЕРИНГ ---
    return (
        <div className="table-responsive">
            <table className="reading-table">
                <thead>
                    <tr>
                        {tableHeaders.map(({ key, label }) => (
                            <th 
                                key={key}
                                onClick={() => handleSort(key)}
                                className={key !== 'actions' ? 'sortable-header' : ''}
                            >
                                {label}{' '}
                                {sortColumn === key && (sortOrder === 'asc' ? '▲' : '▼')}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {sortedEntries.map(entry => (
                        <tr key={entry.id} className="table-row">
                            <td>{entry.title}</td>
                            <td>{entry.author}</td>
                            <td className="text-center">{entry.pages}</td>
                            <td className="text-center">{displayRating(entry.rating)}</td>
                            <td>{displayStatus(entry.status)}</td>
                            
                            {/* Колонка Дії */}
                            <td className="table-actions">
                                <div className="action-buttons">
                                    <button 
                                        onClick={() => onEdit(entry)} 
                                        className="btn action-btn edit"
                                    >
                                        ✏️ Редагувати
                                    </button>
                                    <button 
                                        onClick={() => onDelete(entry.id)} 
                                        className="btn action-btn delete"
                                    >
                                        ❌ Видалити
                                    </button>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default EntriesTable;