// src/components/StatusChart.tsx
import React, { useEffect, useRef } from 'react';
import { ReadingEntry } from '../types/models';

interface StatusChartProps {
    entries: ReadingEntry[];
}

// Функція для підготовки даних для Chart.js
const getChartData = (entries: ReadingEntry[]) => {
    const statusCounts = entries.reduce((acc, entry) => {
        // Рахуємо кількість книг за кожним статусом
        acc[entry.status] = (acc[entry.status] || 0) + 1;
        return acc;
    }, {} as Record<ReadingEntry['status'], number>);

    return {
        labels: Object.keys(statusCounts),
        data: Object.values(statusCounts),
    };
};

const StatusChart: React.FC<StatusChartProps> = ({ entries }) => {
    const chartRef = useRef<HTMLCanvasElement | null>(null);
    const chartInstance = useRef<any>(null);

    // Логіка ініціалізації та оновлення графіка
    useEffect(() => {
        const { labels, data } = getChartData(entries);

        // Перевірка: Якщо всі статуси порожні, не відображаємо
        if (data.every(count => count === 0)) {
            if (chartInstance.current) {
                chartInstance.current.destroy();
                chartInstance.current = null;
            }
            return;
        }

        // Якщо примірник графіка вже існує, знищуємо його перед оновленням
        if (chartInstance.current) {
            chartInstance.current.destroy();
        }

        if (chartRef.current) {
            // Припускаємо, що Chart.js підключено глобально (через CDN у index.html)
            const Chart = (window as any).Chart;

            chartInstance.current = new Chart(chartRef.current, {
                type: 'pie', // Коловий графік (для розподілу)
                data: {
                    labels: labels,
                    datasets: [{
                        label: 'Кількість книг',
                        data: data,
                        backgroundColor: [
                            'rgba(255, 159, 64, 0.8)', // Планую
                            'rgba(54, 162, 235, 0.8)', // Читаю
                            'rgba(75, 192, 192, 0.8)', // Прочитано
                        ],
                        borderWidth: 1
                    }]
                },
                options: {
                    responsive: true,
                    plugins: {
                        legend: {
                            position: 'top',
                        },
                        title: {
                            display: true,
                            text: 'Розподіл Книг за Статусом'
                        }
                    }
                }
            });
        }
    }, [entries]);

    return (
        <div className="chart-container card">
            <h3>📈 Розподіл за Статусом</h3>
            <div className="chart-wrapper">
                <canvas ref={chartRef}></canvas>
            </div>
        </div>
    );
};

export default StatusChart;