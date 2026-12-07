// ЛАБОРАТОРНАЯ РАБОТА №5
// ВАРИАНТ 19
// ТЕМА: ИСТОРИК И РЕКОНСТРУКТОР

// Генератор уникального идентификатора события
function generateEventId() {
    return "evt_" + Date.now() + "_" + Math.random().toString(36).slice(2, 9);
}

// 1. ПОИСК ЭЛЕМЕНТОВ DOM
const addEventBtn = document.getElementById("addEventBtn");
const toggleTimelineBtn = document.getElementById("toggleTimelineBtn");
const themeBtn = document.getElementById("themeBtn");
const timelineContainer = document.querySelector("#timelineContainer");

// 2. ПРОВЕРКА НАЛИЧИЯ ЭЛЕМЕНТОВ
if (!addEventBtn || !toggleTimelineBtn || !themeBtn || !timelineContainer) {
    console.error("Ошибка: необходимый HTML-элемент не найден.");
} else {

    // 3. ПОЛУЧЕНИЕ НАЧАЛЬНЫХ СОБЫТИЙ ИЗ HTML
    const initialCards = document.querySelectorAll(".event-card");
    let events = new Array();

    // 4. ВОССТАНОВЛЕНИЕ СОБЫТИЙ ИЗ LOCALSTORAGE
    const savedEvents = localStorage.getItem("historicalEvents");

    if (savedEvents !== null) {
        try {
            const parsedEvents = JSON.parse(savedEvents);
            if (Array.isArray(parsedEvents)) {
                events = parsedEvents
                    .filter(function (event) {
                        return event &&
                            typeof event.date === "string" &&
                            typeof event.title === "string";
                    })
                    .map(function (event) {
                        return {
                            id: typeof event.id === "string" ? event.id : generateEventId(),
                            date: event.date,
                            title: event.title
                        };
                    });
            } else {
                console.error("Ошибка: неверный формат сохранённых событий.");
            }
        } catch (error) {
            console.error("Ошибка при чтении событий:", error);
        }
    } else {
        // Если сохранённых данных нет, используем события из HTML
        initialCards.forEach(function (card) {
            const date = card.querySelector(".event-date");
            const title = card.querySelector("h3");

            if (date && title) {
                events.push({
                    id: generateEventId(),
                    date: date.textContent.trim(),
                    title: title.textContent.trim()
                });
            }
        });
    }

    // 5. ФУНКЦИЯ СОХРАНЕНИЯ СОБЫТИЙ
    function saveEvents() {
        localStorage.setItem("historicalEvents", JSON.stringify(events));
    }

    // 6. ФУНКЦИЯ ОТОБРАЖЕНИЯ СОБЫТИЙ
    function displayEvents() {
        timelineContainer.innerHTML = "";

        events.forEach(function (event) {
            const card = document.createElement("article");
            card.className = "event-card";
            card.dataset.eventId = event.id;

            const date = document.createElement("p");
            date.className = "event-date";
            date.textContent = event.date;

            const title = document.createElement("h3");
            title.textContent = event.title;

            const deleteBtn = document.createElement("button");
            deleteBtn.textContent = "Удалить";
            deleteBtn.className = "delete-event-btn";
            deleteBtn.type = "button";

            // Передаём уникальный ID события и кнопку для блокировки повторного нажатия
            deleteBtn.addEventListener("click", function () {
                deleteEvent(event.id, card, deleteBtn);
            });

            card.appendChild(date);
            card.appendChild(title);
            card.appendChild(deleteBtn);

            timelineContainer.appendChild(card);
        });
    }

    // 7. ДОБАВЛЕНИЕ НОВОГО СОБЫТИЯ
    addEventBtn.addEventListener("click", function () {
        const date = prompt("Введите дату исторического события:");
        if (date === null || date.trim() === "") {
            alert("Дата события не введена!");
            return;
        }

        const title = prompt("Введите название исторического события:");
        if (title === null || title.trim() === "") {
            alert("Название события не введено!");
            return;
        }

        const newEvent = {
            id: generateEventId(),
            date: date.trim(),
            title: title.trim()
        };

        events.push(newEvent);
        saveEvents();
        displayEvents();

        alert("Историческое событие успешно добавлено!");
    });

    // 8. БЕЗОПАСНОЕ УДАЛЕНИЕ ПО УНИКАЛЬНОМУ ID С БЛОКИРОВКОЙ ПОВТОРНОГО НАЖАТИЯ
    function deleteEvent(eventId, card, deleteBtn) {
        // Блокируем повторное нажатие, если карточка уже удаляется
        if (card.dataset.deleting === "true") {
            return;
        }

        const exists = events.some(function (item) {
            return item.id === eventId;
        });

        if (!exists) {
            console.error("Ошибка: событие не найдено!");
            return;
        }

        // Блокируем кнопку и помечаем карточку как удаляемую
        card.dataset.deleting = "true";
        deleteBtn.disabled = true;
        card.classList.add("fade-out");

        // Удаляем событие по уникальному ID после завершения анимации
        setTimeout(function () {
            events = events.filter(function (item) {
                return item.id !== eventId;
            });
            saveEvents();
            card.remove();
            console.log("Историческое событие удалено (ID:", eventId, ").");
        }, 300);
    }

    // 9. СКРЫТИЕ И ОТОБРАЖЕНИЕ ХРОНОЛОГИИ
    toggleTimelineBtn.addEventListener("click", function () {
        timelineContainer.classList.toggle("hidden");

        if (timelineContainer.classList.contains("hidden")) {
            toggleTimelineBtn.textContent = "Показать хронологию";
        } else {
            toggleTimelineBtn.textContent = "Свернуть хронологию";
        }
    });

    // 10. ВОССТАНОВЛЕНИЕ СОХРАНЁННОЙ ТЕМЫ
    const savedTheme = localStorage.getItem("pageTheme");
    if (savedTheme === "dark") {
        document.body.classList.add("theme-dark");
    } else {
        document.body.classList.remove("theme-dark");
    }

    // 11. ПЕРЕКЛЮЧЕНИЕ СВЕТЛОЙ И ТЁМНОЙ ТЕМЫ
    themeBtn.addEventListener("click", function () {
        document.body.classList.toggle("theme-dark");

        const currentTheme = document.body.classList.contains("theme-dark") ? "dark" : "light";
        localStorage.setItem("pageTheme", currentTheme);
        console.log("Тема страницы изменена:", currentTheme);
    });

    // 12. ПЕРВОНАЧАЛЬНОЕ ОТОБРАЖЕНИЕ ХРОНОЛОГИИ И СОХРАНЕНИЕ
    displayEvents();
    saveEvents();

    const allDeleteButtons = document.querySelectorAll(".delete-event-btn");
    console.log("Количество кнопок удаления:", allDeleteButtons.length);
    console.log("Лабораторная работа №5 успешно загружена!");
}
