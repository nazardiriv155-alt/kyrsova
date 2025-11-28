// src/components/MetricsCard.tsx
import React from 'react';
import { ReadingEntry } from '../types/models';

interface MetricsCardProps {
    entries: ReadingEntry[];
}

const MetricsCard: React.FC<MetricsCardProps> = ({ entries }) => {
    
    // --- АНАЛІТИЧНІ ОБЧИСЛЕННЯ (Вимога 1) ---
    
    // 1. Сумарна кількість прочитаних сторінок 
    const totalReadPages = entries
        .filter(e => e.status === 'Прочитано')
        .reduce((sum, entry) => sum + entry.pages, 0);

    // 2. Відсоток прочитаних книг
    const completedCount = entries.filter(e => e.status === 'Прочитано').length;
    const totalCount = entries.length;
    const completionPercentage = totalCount > 0 
        ? ((completedCount / totalCount) * 100).toFixed(1)
        : '0';

    // 3. Середня оцінка
    const ratedEntries = entries.filter(e => e.rating > 0);
    const averageRating = ratedEntries.length > 0 
        ? (ratedEntries.reduce((sum, e) => sum + e.rating, 0) / ratedEntries.length).toFixed(1)
        : 'Н/Д';

    return (
        <div className="metrics-grid">
            <div className="metric-item card">
                <p className="metric-label">📚 Всього книг у журналі</p>
                <p className="metric-value">{totalCount}</p>
            </div>
            
            <div className="metric-item card">
                <p className="metric-label">✅ Відсоток завершення</p>
                <p className="metric-value">{completionPercentage}%</p>
            </div>
            
            <div className="metric-item card">
                <p className="metric-label">📝 Сторінок прочитано</p>
                <p className="metric-value">{totalReadPages}</p>
            </div>
            
            <div className="metric-item card">
                <p className="metric-label">📊 Середня оцінка</p>
                <p className="metric-value">{averageRating} ⭐</p>
            </div>
        </div>
    );
};

export default MetricsCard;