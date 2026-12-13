const form = document.getElementById('calorie-form');
const resultDiv = document.getElementById('result');
const themeSwitcher = document.getElementById('theme-switcher');
const progressBar = document.querySelector('.progress-bar');
let progressInterval;

// --- ПРОГРЕСС-БАР ---
function startProgress() {
    let width = 0;
    clearInterval(progressInterval);
    progressBar.style.width = '0%';
    progressInterval = setInterval(() => {
        if (width >= 100) {
            clearInterval(progressInterval);
        } else {
            width += Math.random() * 8;
            if (width > 100) width = 100;
            progressBar.style.width = width + '%';
        }
    }, 80);
}
function stopProgress() {
    clearInterval(progressInterval);
    progressBar.style.width = '100%';
    setTimeout(() => progressBar.style.width = '0%', 600);
}

// === СОХРАНЕНИЕ ДАННЫХ ФОРМЫ ===
function saveFormData() {
    const age = document.getElementById('age').value;
    const weight = document.getElementById('weight').value;
    const height = document.getElementById('height').value;

    // Получаем значения с наших красивых кнопок
    const genderBtn = document.querySelector('.toggle-group .toggle-btn.active');
    const activityCard = document.querySelector('.activity-card.selected');

    const data = {
        age: age,
        weight: weight,
        height: height,
        gender: genderBtn?.dataset.value || '',
        activity: activityCard?.dataset.value || '1.55'
    };
    localStorage.setItem('formData', JSON.stringify(data));
}

// === ВОССТАНОВЛЕНИЕ ДАННЫХ ПРИ ЗАГРУЗКЕ СТРАНИЦЫ ===
function restoreFormState() {
    const saved = localStorage.getItem('formData');
    if (saved) {
        const data = JSON.parse(saved);

        // Заполняем обычные инпуты
        document.getElementById('age').value = data.age || '';
        document.getElementById('weight').value = data.weight || '';
        document.getElementById('height').value = data.height || '';

        // Восстанавливаем выбор пола
        if (data.gender) {
            const activeGenderBtn = document.querySelector(`.toggle-group .toggle-btn[data-value="${data.gender}"]`);
            if (activeGenderBtn) {
                document.querySelectorAll('.toggle-group .toggle-btn').forEach(btn => btn.classList.remove('active'));
                activeGenderBtn.classList.add('active');
                // Также ставим галочку в настоящий input ради доступности
                document.querySelector(`input[name="gender"][value="${data.gender}"]`).checked = true;
            }
        }

        // Восстанавливаем выбор активности
        if (data.activity) {
            const activeActivityCard = document.querySelector(`.activity-card[data-value="${data.activity}"]`);
            if (activeActivityCard) {
                document.querySelectorAll('.activity-card').forEach(card => card.classList.remove('selected'));
                activeActivityCard.classList.add('selected');
            }
        }
    }
}

// === ТЕМНАЯ ТЕМА ===
const currentTheme = localStorage.getItem('theme') || 'light';
if (currentTheme === 'dark') {
    document.body.classList.add('dark-theme');
    themeSwitcher.checked = true;
}
themeSwitcher.addEventListener('change', function () {
    if (this.checked) {
        document.body.classList.add('dark-theme');
        localStorage.setItem('theme', 'dark');
    } else {
        document.body.classList.remove('dark-theme');
        localStorage.setItem('theme', 'light');
    }
});

// === РАСЧЕТ И ВАЛИДАЦИЯ (без изменений) ===
function calculateBMR(weight, height, age, gender) {
    return gender === 'male'
        ? 10 * weight + 6.25 * height - 5 * age + 5
        : 10 * weight + 6.25 * height - 5 * age - 161;
}
function validateInputs(age, weight, height) {
    const errors = [];
    if (age < 10 || age > 100) errors.push("Возраст от 10 до 100 лет.");
    if (weight < 30 || weight > 250) errors.push("Вес от 30 до 250 кг.");
    if (height < 100 || height > 250) errors.push("Рост от 100 до 250 см.");
    return errors;
}
function showResult(message) {
    resultDiv.textContent = message;
    resultDiv.style.display = 'block';
    resultDiv.style.color = getComputedStyle(document.documentElement).getPropertyValue('--text-dark').trim();
    resultDiv.classList.remove('error-message');
    stopProgress();
}
function showError(message) {
    resultDiv.textContent = message;
    resultDiv.style.display = 'block';
    resultDiv.style.color = 'red';
    resultDiv.classList.add('error-message');
    stopProgress();
}

// === ОБРАБОТЧИК ОТПРАВКИ ФОРМЫ ===
function handleFormSubmit(event) {
    event.preventDefault();
    startProgress();

    setTimeout(() => {
        saveFormData(); // Сохраняем перед расчетом

        const age = parseInt(document.getElementById('age').value);
        const weight = parseFloat(document.getElementById('weight').value);
        const height = parseFloat(document.getElementById('height').value);

        const genderBtn = document.querySelector('.toggle-group .toggle-btn.active');
        const gender = genderBtn?.dataset.value || 'male';

        const activityCard = document.querySelector('.activity-card.selected');
        const activityLevel = activityCard ? parseFloat(activityCard.dataset.value) : 1.55;

        if (!age || !weight || !height) {
            showError("Заполните все поля!");
            return;
        }

        const validationErrors = validateInputs(age, weight, height);
        if (validationErrors.length > 0) {
            showError(validationErrors.join(" "));
            return;
        }

        const bmr = calculateBMR(weight, height, age, gender);
        const tdee = bmr * activityLevel;
        showResult(`Ваша норма калорий: ${Math.round(tdee)} ккал`);

    }, 1000);
}

// === КНОПКА СБРОСА (очищает всё, включая память) ===
const resetBtn = document.getElementById('reset-btn');
if (resetBtn) {
    resetBtn.addEventListener('click', function () {
        // Удаляем данные из памяти браузера
        localStorage.removeItem('formData');
        // Скрываем результат
        resultDiv.style.display = 'none';
        resultDiv.textContent = '';
    });
}

// === КЛИКИ ПО ИНТЕРАКТИВНЫМ КНОПКАМ ===
document.querySelectorAll('.toggle-group .toggle-btn').forEach(btn => {
    btn.addEventListener('click', function () {
        document.querySelectorAll('.toggle-group .toggle-btn').forEach(b => b.classList.remove('active'));
        this.classList.add('active');
        saveFormData(); // Сохраняем сразу при смене пола
    });
});

document.querySelectorAll('.activity-card').forEach(card => {
    card.addEventListener('click', function () {
        document.querySelectorAll('.activity-card').forEach(c => c.classList.remove('selected'));
        this.classList.add('selected');
        saveFormData(); // Сохраняем сразу при выборе активности
    });
});

// === ЗАПУСК ПРИ ЗАГРУЗКЕ СТРАНИЦЫ ===
document.addEventListener('DOMContentLoaded', () => {
    restoreFormState(); // <-- Главная функция восстановления!
    form.addEventListener('submit', handleFormSubmit);
});