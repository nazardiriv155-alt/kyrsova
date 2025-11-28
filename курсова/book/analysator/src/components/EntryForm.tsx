// src/components/EntryForm.tsx
import React, { useState, useEffect } from 'react';
import { ReadingEntry } from '../types/models.js'; // Змінено на .js для коректного імпорту

// Визначення початкового стану форми (без id та rating)
// Важливо: TypeScript виведе цей тип як Omit<ReadingEntry, 'id' | 'rating'>
const initialFormState: Omit<ReadingEntry, 'id' | 'rating'> = {
    title: '',
    author: '',
    pages: 0,
    startDate: '', // Початкове значення для input type="date"
    finishDate: null, 
    status: 'Планую',
};

// Визначення типу для об'єкта помилок
type EntryErrors = Partial<Record<keyof ReadingEntry, string>>;

interface EntryFormProps {
    onSave: (entry: ReadingEntry) => void;
    entryToEdit: ReadingEntry | null; // Запис, який потрібно редагувати
}

const EntryForm: React.FC<EntryFormProps> = ({ onSave, entryToEdit }) => {
    const [formData, setFormData] = useState<Omit<ReadingEntry, 'id' | 'rating'>>(initialFormState);
    const [rating, setRating] = useState<number>(0);
    const [errors, setErrors] = useState<EntryErrors>({});

    // --- Хук для режиму редагування ---
    useEffect(() => {
        if (entryToEdit) {
            // КОНФЛІКТ ВИПРАВЛЕНО: Коректна деструктуризація
            const { id, rating, ...restOfReadingEntry } = entryToEdit;

            // Ми повинні явно виключити 'id' і 'rating' з повного об'єкта
            const updatedFormData: Omit<ReadingEntry, 'id' | 'rating'> = {
                ...restOfReadingEntry, // Беремо всі поля, крім id, rating
                // Обробка null для дати
                finishDate: entryToEdit.finishDate || '', 
            };
            
            setFormData(updatedFormData);
            setRating(rating);
        } else {
            // Інакше скидаємо форму
            setFormData(initialFormState);
            setRating(0);
            setErrors({});
        }
    }, [entryToEdit]);

    // --- Обробники подій ---
    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { id, value } = e.target;
        
        // Типізуємо ключ для безпечного доступу до formData
        const inputName = id as keyof Omit<ReadingEntry, 'id' | 'rating'>;

        if (id === 'rating') {
            setRating(parseInt(value));
            return;
        }
        
        setFormData(prev => ({ 
            ...prev, 
            [inputName]: inputName === 'pages' ? parseInt(value) || 0 : value 
        }));
    };

    const validate = (): boolean => {
        const newErrors: EntryErrors = {};
        let isValid = true;
        
        // 1. Валідація Назви
        if (!formData.title || formData.title.length < 3) {
            newErrors.title = "Назва має бути довшою за 3 символи.";
            isValid = false;
        }
        
        // 2. Валідація Автора
        if (!formData.author || formData.author.length < 3) {
            newErrors.author = "Ім'я автора має бути довше за 3 символи.";
            isValid = false;
        }
        
        // 3. Валідація Сторінок
        if (formData.pages <= 0 || isNaN(formData.pages)) {
            newErrors.pages = "Введіть коректну кількість сторінок (> 0).";
            isValid = false;
        }

        // 4. Валідація Дат
        if (formData.finishDate && formData.startDate && formData.startDate > formData.finishDate) {
            newErrors.finishDate = "Дата завершення не може бути раніше дати початку.";
            isValid = false;
        }
        // Валідація startDate (не може бути порожнім)
        if (!formData.startDate) {
            newErrors.startDate = "Дата початку є обов'язковою.";
            isValid = false;
        }


        setErrors(newErrors);
        return isValid;
    };
    
    // Обробка відправки форми
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        if (!validate()) {
            return;
        }

        const entryToSave: ReadingEntry = {
            id: entryToEdit ? entryToEdit.id : Date.now(), 
            ...formData,
            rating: rating,
            finishDate: formData.finishDate === '' ? null : formData.finishDate,
        };

        onSave(entryToSave);
        
        // Скидаємо форму
        setFormData(initialFormState);
        setRating(0);
        setErrors({});
    };

    const handleClear = () => {
        setFormData(initialFormState);
        setRating(0);
        setErrors({});
        if (entryToEdit) {
            onSave(entryToEdit); 
        }
    };


    // --- РЕНДЕРИНГ ФОРМИ ---
    return (
        <form onSubmit={handleSubmit} className="reading-form-container">
            <h3 className="form-title">{entryToEdit ? '📝 Оновити Запис' : '✍️ Додати Нову Книгу'}</h3>
            
            {/* Рядок 1: Назва та Автор */}
            <div className="form-row">
                <div className="form-group">
                    <label htmlFor="title">Назва Книги:</label>
                    <input 
                        type="text" 
                        id="title" 
                        value={formData.title} 
                        onChange={handleChange} 
                        className={errors.title ? 'input-error' : ''}
                    />
                    {errors.title && <div className="error-message">{errors.title}</div>}
                </div>
                <div className="form-group">
                    <label htmlFor="author">Автор:</label>
                    <input 
                        type="text" 
                        id="author" 
                        value={formData.author} 
                        onChange={handleChange} 
                        className={errors.author ? 'input-error' : ''}
                    />
                    {errors.author && <div className="error-message">{errors.author}</div>}
                </div>
            </div>

            {/* Рядок 2: Сторінки, Оцінка, Статус, Дата Початку */}
            <div className="form-row four-columns">
                <div className="form-group">
                    <label htmlFor="pages">К-ть сторінок:</label>
                    <input 
                        type="number" 
                        id="pages" 
                        value={formData.pages <= 0 ? '' : formData.pages}
                        onChange={handleChange} 
                        min="1"
                        className={errors.pages ? 'input-error' : ''}
                    />
                    {errors.pages && <div className="error-message">{errors.pages}</div>}
                </div>
                <div className="form-group">
                    <label htmlFor="rating">Оцінка (1-5):</label>
                    <select id="rating" value={rating} onChange={handleChange}>
                        <option value="0">⭐ Не оцінено</option>
                        <option value="5">⭐⭐⭐⭐⭐ 5</option>
                        <option value="4">⭐⭐⭐⭐ 4</option>
                        <option value="3">⭐⭐⭐ 3</option>
                        <option value="2">⭐⭐ 2</option>
                        <option value="1">⭐ 1</option>
                    </select>
                </div>
                <div className="form-group">
                    <label htmlFor="status">Статус:</label>
                    <select id="status" value={formData.status} onChange={handleChange}>
                        <option value="Планую">⏳ Планую</option>
                        <option value="Читаю">📖 Читаю</option>
                        <option value="Прочитано">✅ Прочитано</option>
                    </select>
                </div>
                <div className="form-group">
                    <label htmlFor="startDate">Дата Початку:</label>
                    <input type="date" id="startDate" value={formData.startDate} onChange={handleChange} />
                    {errors.startDate && <div className="error-message">{errors.startDate}</div>}
                </div>
            </div>

            {/* Рядок 3: Дата Завершення */}
            <div className="form-row">
                <div className="form-group third-column">
                    <label htmlFor="finishDate">Дата Завершення:</label>
                    <input type="date" id="finishDate" value={formData.finishDate || ''} onChange={handleChange} />
                    {errors.finishDate && <div className="error-message">{errors.finishDate}</div>}
                </div>
            </div>

            {/* Кнопки */}
            <div className="form-actions">
                <button type="submit" className="btn btn-primary">
                    {entryToEdit ? '📝 Оновити Запис' : '💾 Зберегти Запис'}
                </button>
                <button type="button" onClick={handleClear} className="btn btn-secondary">
                    🗑️ Очистити Форму
                </button>
            </div>
        </form>
    );
};

export default EntryForm;