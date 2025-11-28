// src/App.tsx
import React, { useState, useEffect } from 'react';

// Імпорти: Модель та утиліти LocalStorage
import { ReadingEntry } from './types/models.js'; 
import { getEntries, saveEntries, exportToCsv } from './utils/storage.js'; 

// Імпорти: Компоненти UI
import EntryForm from './components/EntryForm.tsx'; 
import EntriesTable from './components/EntriesTable.tsx'; 
import MetricsCard from './components/MetricsCard.tsx'; 
import StatusChart from './components/StatusChart.tsx'; 

import './App.css'; 

// Головний компонент керування станом
const App: React.FC = () => {
    
    const [entries, setEntries] = useState<ReadingEntry[]>(getEntries); 
    const [entryToEdit, setEntryToEdit] = useState<ReadingEntry | null>(null);
    // ДОДАНО: Стан для фільтрації за статусом (за замовчуванням 'Всі')
    const [filterStatus, setFilterStatus] = useState<string>('Всі'); 

    // Збереження даних у LocalStorage при кожній зміні entries
    useEffect(() => {
        saveEntries(entries);
    }, [entries]);

    // ------------------------------------
    // CRUD ФУНКЦІЇ 
    // ------------------------------------
    
    // Функції handleSave, handleEdit, handleDelete, handleClearAll, handleExportCsv... (залишаються без змін)
    
    const handleSave = (newEntry: ReadingEntry) => {
        if (entryToEdit) {
            setEntries((prev: ReadingEntry[]) => prev.map(e => e.id === newEntry.id ? newEntry : e));
            setEntryToEdit(null);
        } else {
            const entryWithId = { ...newEntry, id: Date.now() };
            setEntries((prev: ReadingEntry[]) => [...prev, entryWithId]);
        }
    };
    
    const handleEdit = (entry: ReadingEntry) => {
        setEntryToEdit(entry);
    };

    const handleDelete = (id: number) => {
        if (window.confirm("Ви впевнені, що хочете видалити цей запис?")) {
            setEntries((prev: ReadingEntry[]) => prev.filter(e => e.id !== id));
        }
    };

    const handleClearAll = () => {
        if (window.confirm("Видалити ВСІ дані журналу читання?")) {
            setEntries([]);
            setEntryToEdit(null); 
        }
    };

    const handleExportCsv = () => {
        exportToCsv(entries);
    }

    // ------------------------------------
    // ЛОГІКА ФІЛЬТРАЦІЇ
    // ------------------------------------
    
    // Обчислення відфільтрованого списку
    const filteredEntries = entries.filter(entry => {
        if (filterStatus === 'Всі') {
            return true; // Показуємо всі
        }
        return entry.status === filterStatus; // Фільтруємо за обраним статусом
    });

    // ------------------------------------
    // РЕНДЕРИНГ
    // ------------------------------------
    
    // Отримуємо всі унікальні статуси для випадаючого списку
    const allStatuses = ['Всі', ...new Set(entries.map(e => e.status))];
    
    return (
        <div className="container">
            <header className="app-header">
                <h1>📚 Мій Журнал Читання</h1>
                <div className="header-actions">
                    <button onClick={handleExportCsv} className="btn btn-primary export-btn">
                        📥 Експорт CSV
                    </button>
                    <button onClick={handleClearAll} className="btn btn-secondary clear-all-btn">
                        🧹 Очистити все
                    </button>
                </div>
            </header>
            
            <section className="card form-section">
                <h2>✍️ Додати/Редагувати Книгу</h2>
                <EntryForm onSave={handleSave} entryToEdit={entryToEdit} />
            </section>
            
            {/* 1. Секція ТАБЛИЦІ */}
            <section className="card table-section">
                <div className="table-header-controls"> {/* ДОДАНО: Контейнер для заголовка та фільтра */}
                    <h2>📊 Мої Книги ({filteredEntries.length} з {entries.length} записів)</h2>
                    
                    {/* ДОДАНО: Елемент керування ФІЛЬТРОМ */}
                    <div className="filter-control">
                        <label htmlFor="status-filter">Фільтр:</label>
                        <select 
                            id="status-filter" 
                            value={filterStatus} 
                            onChange={(e) => setFilterStatus(e.target.value)}
                        >
                            {/* Генеруємо опції з унікальних статусів + "Всі" */}
                            {allStatuses.map(status => (
                                <option key={status} value={status}>{status}</option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* ПЕРЕДАЄМО ВІДФІЛЬТРОВАНІ ЗАПИСИ */}
                <EntriesTable 
                    entries={filteredEntries} 
                    onEdit={handleEdit} 
                    onDelete={handleDelete} 
                />
            </section>

            {/* 2. Секція Графіка та Метрик */}
            <section className="analytics-layout"> 
                <div className="metrics-wrapper">
                    <MetricsCard entries={entries} />
                </div>
                
                <div className="chart-wrapper">
                    <StatusChart entries={entries} />
                </div>
            </section>
        </div>
    );
};

export default App;