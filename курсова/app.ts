// 1. Інтерфейс для типізації даних
interface ReadingEntry {
    id: number;
    title: string;
    author: string;
    pages: number;
    rating: number;
    startDate: string;
    finishDate: string | null;
    status: 'Планую' | 'Читаю' | 'Прочитано';
}

// --- ФУНКЦІЯ ПРИМУСОВОЇ ІНІЦІАЛІЗАЦІЇ DOM ---
function getDomElement<T extends HTMLElement>(id: string): T {
    const el = document.getElementById(id);
    
    if (!el) {
        console.error(`Критична помилка: DOM-елемент з ID '${id}' не знайдено.`);
        return document.createElement('div') as any as T; 
    }
    
    return el as T;
}

// --- ЕЛЕМЕНТИ DOM (Змінні для керування) ---
const form = getDomElement<HTMLFormElement>('reading-form');
const readingList = getDomElement<HTMLTableSectionElement>('reading-list');
const entryIdInput = getDomElement<HTMLInputElement>('entry-id');
const submitBtn = getDomElement<HTMLButtonElement>('submit-btn');
const clearBtn = getDomElement<HTMLButtonElement>('clear-btn');
const importBtn = getDomElement<HTMLButtonElement>('import-btn');
const exportBtn = getDomElement<HTMLButtonElement>('export-btn');

// Змінні для зчитування полів
const titleInput = getDomElement<HTMLInputElement>('title');
const authorInput = getDomElement<HTMLInputElement>('author');
const pagesInput = getDomElement<HTMLInputElement>('pages');
const ratingInput = getDomElement<HTMLSelectElement>('rating');
const statusInput = getDomElement<HTMLSelectElement>('status');
const startDateInput = getDomElement<HTMLInputElement>('startDate');
const finishDateInput = getDomElement<HTMLInputElement>('finishDate');

// Змінні для повідомлень про помилки
const titleError = getDomElement<HTMLElement>('error-title');
const authorError = getDomElement<HTMLElement>('error-author');
const pagesError = getDomElement<HTMLElement>('error-pages');

// --- Скидання localStorage (Додано) ---
function clearAllData(): void {
    if (confirm("Ви впевнені, що хочете видалити ВСІ дані журналу читання?")) {
        localStorage.removeItem('readingLogEntries');
        entries = [];
        renderEntries();
        alert("Дані очищено.");
    }
}
// ДОДАЄМО КНОПКУ ОЧИЩЕННЯ ВСЕ (для діагностики)
const header = document.querySelector('header');
if (header) {
    const clearAllBtn = document.createElement('button');
    clearAllBtn.textContent = '🧹 Очистити все'; // Додано емодзі
    clearAllBtn.className = 'btn btn-secondary';
    clearAllBtn.style.marginLeft = '20px';
    clearAllBtn.onclick = clearAllData;
    header.appendChild(clearAllBtn);
}
// --- Кінець Скидання localStorage ---

let entries: ReadingEntry[] = getEntriesFromStorage(); 

// --- Функції ЗБЕРЕЖЕННЯ та ЗАВАНТАЖЕННЯ (localStorage) ---

function getEntriesFromStorage(): ReadingEntry[] {
    const data = localStorage.getItem('readingLogEntries');
    try {
        return data ? JSON.parse(data) : [];
    } catch (e) {
        console.error("Помилка відновлення даних із localStorage:", e);
        return [];
    }
}

function saveEntriesToStorage(data: ReadingEntry[]): void {
    localStorage.setItem('readingLogEntries', JSON.stringify(data));
}

// --- Функції ВАЛІДАЦІЇ ---

function validateEntry(entry: ReadingEntry): boolean {
    let isValid = true;
    
    titleError.textContent = "";
    authorError.textContent = "";
    pagesError.textContent = "";
    
    if (entry.title.length < 3) {
        titleError.textContent = "Назва має бути довшою за 3 символи.";
        isValid = false;
    }

    if (entry.author.length < 3) {
        authorError.textContent = "Ім'я автора має бути довше за 3 символи.";
        isValid = false;
    }
    
    if (entry.pages <= 0 || isNaN(entry.pages)) {
        pagesError.textContent = "Кількість сторінок має бути позитивним числом.";
        isValid = false;
    }

    if (entry.finishDate && entry.startDate && entry.startDate > entry.finishDate) {
         alert("Помилка: Дата завершення не може бути раніше дати початку!");
         isValid = false;
    }

    return isValid;
}

// --- Функції CRUD та Відображення ---

function renderEntries(): void {
    if (readingList.tagName === 'DIV') return; 
    
    readingList.innerHTML = ''; 

    if (entries.length === 0) {
        const row = readingList.insertRow();
        row.innerHTML = `<td colspan="6" class="no-entries">🤷‍♀️ Немає доданих записів.</td>`; // Додано емодзі
        return;
    }

    entries.forEach(entry => {
        const row = readingList.insertRow();
        
        const displayRating = (rating: number): string => {
            if (rating === 0) return '—';
            return '⭐'.repeat(rating) + '☆'.repeat(5 - rating);
        };

        const displayStatus = (status: ReadingEntry['status']): string => {
            switch(status) {
                case 'Планую': return '⏳ Планую';
                case 'Читаю': return '📖 Читаю';
                case 'Прочитано': return '✅ Прочитано';
                default: return status;
            }
        };
        
        row.insertCell().textContent = entry.title;
        row.insertCell().textContent = entry.author;
        row.insertCell().textContent = String(entry.pages);
        row.insertCell().textContent = displayRating(entry.rating);
        row.insertCell().innerHTML = displayStatus(entry.status); // Використовуємо innerHTML для емодзі
        
        const actionsCell = row.insertCell();
        const actionsDiv = document.createElement('div');
        actionsDiv.className = 'action-buttons'; 
        
        const editBtn = document.createElement('button');
        editBtn.textContent = '✏️ Редагувати'; // Додано емодзі
        editBtn.className = 'action-btn edit'; 
        editBtn.onclick = () => editEntry(entry.id);
        actionsDiv.appendChild(editBtn);
        
        const deleteBtn = document.createElement('button');
        deleteBtn.textContent = '❌ Видалити'; // Додано емодзі
        deleteBtn.className = 'action-btn delete'; 
        deleteBtn.onclick = () => deleteEntry(entry.id);
        actionsDiv.appendChild(deleteBtn);
        
        actionsCell.appendChild(actionsDiv);
    });
}

// Функція Редагування
function editEntry(id: number): void {
    const entryToEdit = entries.find(e => e.id === id);
    if (!entryToEdit) return;

    entryIdInput.value = String(entryToEdit.id);
    titleInput.value = entryToEdit.title;
    authorInput.value = entryToEdit.author;
    pagesInput.value = String(entryToEdit.pages);
    ratingInput.value = String(entryToEdit.rating);
    startDateInput.value = entryToEdit.startDate;
    finishDateInput.value = entryToEdit.finishDate || ''; 
    statusInput.value = entryToEdit.status;

    submitBtn.textContent = '📝 Оновити Запис'; // Додано емодзі
    titleError.textContent = ""; 
    authorError.textContent = "";
    pagesError.textContent = "";

    form.scrollIntoView({ behavior: 'smooth' });
}

// Функція Видалення
function deleteEntry(id: number): void {
    if (confirm("Ви впевнені, що хочете видалити цей запис?")) {
        entries = entries.filter(e => e.id !== id);
        saveEntriesToStorage(entries);
        renderEntries();
    }
}

// --- Функції ЕКСПОРТУ / ІМПОРТУ (Виконання вимоги 7) ---

exportBtn.addEventListener('click', () => {
    if (entries.length === 0) {
        alert("Немає записів для експорту.");
        return;
    }
    const dataStr = JSON.stringify(entries, null, 2); 
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `reading_log_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
});

importBtn.addEventListener('click', () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json';
    
    input.onchange = (e) => {
        const file = (e.target as HTMLInputElement).files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const importedData: ReadingEntry[] = JSON.parse(event.target?.result as string);
                
                if (Array.isArray(importedData) && importedData.every(item => item.title && item.author)) {
                    const uniqueImportedData = importedData.map(item => ({
                        ...item, 
                        id: Date.now() + Math.random() 
                    })); 
                    
                    entries = [...entries, ...uniqueImportedData];
                    saveEntriesToStorage(entries);
                    renderEntries();
                    alert(`Успішно імпортовано ${importedData.length} записів!`);
                } else {
                    alert("Помилка: Файл JSON має неправильний формат.");
                }
            } catch (error) {
                alert("Помилка при читанні або парсингу файлу.");
                console.error(error);
            }
        };
        reader.readAsText(file);
    };
    input.click();
});


// --- Обробка Подій Форми та Ініціалізація ---

form.addEventListener('submit', (e: Event) => {
    e.preventDefault();
    
    const finishDateValue = finishDateInput.value.trim();

    const pagesValue = pagesInput.value.trim() || '0';
    const ratingValue = ratingInput.value.trim() || '0'; 

    const newEntry: ReadingEntry = {
        id: entryIdInput.value ? parseInt(entryIdInput.value) : Date.now(), 
        title: titleInput.value.trim(),
        author: authorInput.value.trim(),
        
        pages: parseInt(pagesValue),
        rating: parseInt(ratingValue),
        
        startDate: startDateInput.value,
        finishDate: finishDateValue === '' ? null : finishDateValue, 
        status: statusInput.value as ReadingEntry['status']
    };
    
    if (!validateEntry(newEntry)) {
        return; 
    }

    const existingIndex = entries.findIndex(e => e.id === newEntry.id);

    if (existingIndex > -1) {
        entries[existingIndex] = newEntry;
    } else {
        entries.push(newEntry);
    }

    saveEntriesToStorage(entries);
    renderEntries();
    
    form.reset();
    entryIdInput.value = ''; 
    submitBtn.textContent = '💾 Зберегти Запис'; // Додано емодзі
});

// Функція Очищення форми
clearBtn.addEventListener('click', () => {
    form.reset();
    entryIdInput.value = '';
    submitBtn.textContent = '💾 Зберегти Запис'; // Додано емодзі
    titleError.textContent = ""; 
    authorError.textContent = "";
    pagesError.textContent = "";
});


// Ініціалізація: відображаємо дані при завантаженні сторінки
renderEntries();