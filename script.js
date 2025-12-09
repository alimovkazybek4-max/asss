import { MPI_MODULES, MPI_TASKS, getTask, getModuleTasks } from './modules.js';
import { MPICompiler } from './compiler.js';

// Инициализация приложения
document.addEventListener('DOMContentLoaded', function() {
    // Создаем экземпляр компилятора
    const mpiCompiler = new MPICompiler();
    
    // Инициализация приложения
    initApp(mpiCompiler);
    
    // Загрузка данных
    loadAppData();
    
    // Инициализация событий
    initEvents(mpiCompiler);
});

// Глобальное состояние приложения
const appState = {
    currentSection: 'home',
    currentModule: 1,
    currentTask: 1,
    currentLanguage: 'c',
    user: null,
    progress: {},
    theme: localStorage.getItem('theme') || 'light',
    mpiCompiler: null
};

// Инициализация приложения
function initApp(compiler) {
    appState.mpiCompiler = compiler;
    
    // Установка темы
    if (appState.theme === 'dark') {
        document.body.classList.add('dark-theme');
        const themeBtn = document.getElementById('themeToggle');
        if (themeBtn) themeBtn.innerHTML = '<i class="fas fa-sun"></i>';
    }
    
    // Обновить название университета в заголовке
    document.title = `АТУ | MPI Платформасы`;
    
    // Показать домашнюю секцию
    showSection('home');
}

// Загрузка данных приложения
function loadAppData() {
    // Загрузка прогресса из localStorage
    const savedProgress = localStorage.getItem('mpi_progress');
    if (savedProgress) {
        try {
            appState.progress = JSON.parse(savedProgress);
        } catch (e) {
            console.error('Ошибка загрузки прогресса:', e);
            appState.progress = {};
        }
    }
    
    // Загрузка пользователя
    const savedUser = localStorage.getItem('mpi_user');
    if (savedUser) {
        try {
            appState.user = JSON.parse(savedUser);
            updateUserUI();
        } catch (e) {
            console.error('Ошибка загрузки пользователя:', e);
        }
    }
    
    // Обновление прогресса на главной
    updateHomeProgress();
    
    // Загрузка курсов АТУ
    loadATUCourses();
    
    // Инициализация модулей
    initModules();
}

// Инициализация событий
function initEvents(compiler) {
    // Навигация по секциям
    document.querySelectorAll('[data-section]').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const section = this.getAttribute('data-section');
            showSection(section);
        });
    });
    
    // Переключение темы
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', toggleTheme);
    }
    
    // Кнопка входа
    const loginBtn = document.getElementById('loginBtn');
    if (loginBtn) {
        loginBtn.addEventListener('click', showLoginModal);
    }
    
    // Закрытие модальных окон
    document.querySelectorAll('.modal-close').forEach(btn => {
        btn.addEventListener('click', function() {
            this.closest('.modal').classList.remove('active');
        });
    });
    
    // Клик вне модального окна
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', function(e) {
            if (e.target === this) {
                this.classList.remove('active');
            }
        });
    });
    
    // Форма входа
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    // Компилятор
    initCompilerEvents(compiler);
    
    // Теория
    initTheory();
    
    // Кнопки "Бастау" на главной
    document.querySelectorAll('[data-task]').forEach(btn => {
        btn.addEventListener('click', function() {
            const taskId = this.getAttribute('data-task');
            const moduleId = this.getAttribute('data-module');
            
            showSection('modules');
            setTimeout(() => {
                loadModule(moduleId);
                // Прокрутить к задаче
                setTimeout(() => {
                    const taskElement = document.querySelector(`[data-task-id="${taskId}"]`);
                    if (taskElement) {
                        taskElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        taskElement.classList.add('highlight-task');
                        setTimeout(() => {
                            taskElement.classList.remove('highlight-task');
                        }, 2000);
                    }
                }, 300);
            }, 100);
        });
    });
}

// Инициализация событий компилятора
function initCompilerEvents(compiler) {
    const runBtn = document.getElementById('runCode');
    const compileBtn = document.getElementById('compileCode');
    const saveBtn = document.getElementById('saveCode');
    const clearBtn = document.getElementById('clearCode');
    const formatBtn = document.getElementById('formatCode');
    const loadExampleBtn = document.getElementById('loadExample');
    const clearOutputBtn = document.getElementById('clearOutput');
    
    if (runBtn) runBtn.addEventListener('click', () => runMPICode(compiler));
    if (compileBtn) compileBtn.addEventListener('click', () => checkMPISyntax(compiler));
    if (saveBtn) saveBtn.addEventListener('click', saveMPICode);
    if (clearBtn) clearBtn.addEventListener('click', clearCodeEditor);
    if (formatBtn) formatBtn.addEventListener('click', () => formatMPICode(compiler));
    if (loadExampleBtn) loadExampleBtn.addEventListener('click', () => loadExample(compiler));
    if (clearOutputBtn) clearOutputBtn.addEventListener('click', clearOutput);
}

// Показать секцию
function showSection(sectionId) {
    console.log('Показать секцию:', sectionId);
    
    // Скрыть все секции
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });
    
    // Показать выбранную секцию
    const section = document.getElementById(`${sectionId}-section`);
    if (section) {
        section.classList.add('active');
        appState.currentSection = sectionId;
        
        // Обновить активную ссылку в навигации
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('data-section') === sectionId) {
                link.classList.add('active');
            }
        });
        
        // Обновить URL hash
        window.location.hash = sectionId;
        
        // Прокрутить к началу
        window.scrollTo({ top: 0, behavior: 'smooth' });
        
        // Инициализировать секцию если нужно
        switch(sectionId) {
            case 'modules':
                loadModule(1);
                break;
            case 'theory':
                if (document.getElementById('theoryContent')) {
                    loadTheory('history');
                }
                break;
        }
    } else {
        console.error('Секция не найдена:', sectionId);
    }
}

// Переключение темы
function toggleTheme() {
    const isDark = document.body.classList.toggle('dark-theme');
    appState.theme = isDark ? 'dark' : 'light';
    localStorage.setItem('theme', appState.theme);
    
    const themeBtn = document.getElementById('themeToggle');
    if (themeBtn) {
        themeBtn.innerHTML = isDark ? 
            '<i class="fas fa-sun"></i>' : 
            '<i class="fas fa-moon"></i>';
    }
    
    showNotification(isDark ? 'Түнгі режим қосылды' : 'Күндізгі режим қосылды', 'success');
}

// Показать модальное окно входа
function showLoginModal() {
    const modal = document.getElementById('loginModal');
    if (modal) {
        modal.classList.add('active');
    }
}

// Обработка входа
function handleLogin(e) {
    e.preventDefault();
    
    const usernameInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');
    
    if (!usernameInput || !passwordInput) return;
    
    const username = usernameInput.value;
    const password = passwordInput.value;
    
    if (!username || !password) {
        showNotification('Барлық өрістерді толтырыңыз', 'error');
        return;
    }
    
    // Симуляция входа
    showLoader();
    
    setTimeout(() => {
        appState.user = {
            id: Date.now(),
            username: username,
            name: getRandomStudentName(),
            role: username.includes('admin') ? 'admin' : 'student',
            department: getRandomDepartment(),
            enrollmentYear: '2024',
            gpa: (Math.random() * 2 + 3).toFixed(2),
            joined: new Date().toISOString()
        };
        
        localStorage.setItem('mpi_user', JSON.stringify(appState.user));
        updateUserUI();
        
        const loginModal = document.getElementById('loginModal');
        if (loginModal) loginModal.classList.remove('active');
        
        const loginForm = document.getElementById('loginForm');
        if (loginForm) loginForm.reset();
        
        showNotification(`Қош келдіңіз, ${appState.user.name}!`, 'success');
        hideLoader();
    }, 1000);
}

// Генерация случайного имени студента
function getRandomStudentName() {
    const names = [
        'Алиев Али',
        'Бекова Айгерім',
        'Қасымов Данияр',
        'Омарова Гүлназ',
        'Сәттаров Нұрлан',
        'Жұмабаева Айнур',
        'Тәжібаев Бақыт',
        'Исаева Диана',
        'Мұратбек Ерлан',
        'Сағиева Жанна'
    ];
    return names[Math.floor(Math.random() * names.length)];
}

// Генерация случайного факультета
function getRandomDepartment() {
    const departments = [
        'Ақпараттық технологиялар',
        'Компьютерлік инженерия',
        'Электроника және автоматтандыру',
        'Энергетика',
        'Құрылыс инженериясы',
        'Машина жасау'
    ];
    return departments[Math.floor(Math.random() * departments.length)];
}

// Обновление UI пользователя
function updateUserUI() {
    const loginBtn = document.getElementById('loginBtn');
    if (loginBtn && appState.user) {
        loginBtn.innerHTML = `
            <i class="fas fa-user-graduate"></i> 
            ${appState.user.name.split(' ')[0]}
        `;
        loginBtn.onclick = function() {
            showUserProfile();
        };
    }
}

// Обновление прогресса на главной
function updateHomeProgress() {
    const progressElements = document.querySelectorAll('.progress-fill');
    if (progressElements.length === 0) return;
    
    // Рассчитываем реальный прогресс
    const progress = calculateModuleProgress();
    
    progressElements.forEach((el, index) => {
        const moduleId = index + 1;
        const moduleProgress = progress[moduleId] || 0;
        el.style.width = `${moduleProgress}%`;
        
        // Обновляем текст прогресса
        const progressText = el.closest('.module-progress')?.querySelector('.progress-text');
        if (progressText) {
            const completed = Math.round((moduleProgress / 100) * 10);
            progressText.textContent = `${completed}/10 орындалды`;
        }
    });
}

// Расчет прогресса по модулям
function calculateModuleProgress() {
    const progress = {};
    
    for (let moduleId = 1; moduleId <= 6; moduleId++) {
        if (appState.progress[moduleId]) {
            const completedTasks = Object.values(appState.progress[moduleId]).filter(task => task.completed).length;
            progress[moduleId] = (completedTasks / 10) * 100;
        } else {
            progress[moduleId] = 0;
        }
    }
    
    return progress;
}

// Загрузка курсов АТУ
function loadATUCourses() {
    const coursesContainer = document.querySelector('.atu-courses');
    if (!coursesContainer) return;
    
    const courses = [
        {
            icon: 'fas fa-laptop-code',
            title: 'Ақпараттық технологиялар',
            description: 'Программирование, алгоритмдер, деректер құрылымдары, веб-әзірлеу'
        },
        {
            icon: 'fas fa-network-wired',
            title: 'Компьютерлік инженерия',
            description: 'Желілер, киберқауіпсіздік, бұлттық технологиялар, IoT'
        },
        {
            icon: 'fas fa-robot',
            title: 'Жасанды интеллект',
            description: 'Машиналық оқыту, нейрондық желілер, деректер талдау, компьютерлік көру'
        }
    ];
    
    coursesContainer.innerHTML = courses.map(course => `
        <div class="course-card">
            <h3><i class="${course.icon}"></i> ${course.title}</h3>
            <p>${course.description}</p>
        </div>
    `).join('');
}

// Инициализация модулей
function initModules() {
    const moduleTabs = document.getElementById('moduleTabs');
    if (!moduleTabs) return;
    
    moduleTabs.innerHTML = MPI_MODULES.map(module => `
        <button class="module-tab ${module.id === 1 ? 'active' : ''}" 
                data-module="${module.id}"
                title="${module.description}">
            <i class="${module.icon}"></i>
            ${module.name}
            <span class="badge">${module.tasks} тапсырма</span>
        </button>
    `).join('');
    
    // Добавить обработчики для вкладок
    moduleTabs.querySelectorAll('.module-tab').forEach(tab => {
        tab.addEventListener('click', function() {
            const moduleId = this.getAttribute('data-module');
            loadModule(moduleId);
        });
    });
}

// Загрузка модуля
function loadModule(moduleId) {
    console.log('Загрузка модуля:', moduleId);
    appState.currentModule = parseInt(moduleId);
    
    const moduleTabs = document.getElementById('moduleTabs');
    if (moduleTabs) {
        // Обновить активную вкладку
        moduleTabs.querySelectorAll('.module-tab').forEach(tab => {
            tab.classList.remove('active');
            if (parseInt(tab.getAttribute('data-module')) === parseInt(moduleId)) {
                tab.classList.add('active');
            }
        });
    }
    
    // Загрузить задачи модуля
    loadModuleTasks(moduleId);
}

// Загрузка задач модуля
function loadModuleTasks(moduleId) {
    const moduleContent = document.getElementById('moduleContent');
    if (!moduleContent) return;
    
    console.log('Загрузка задач для модуля:', moduleId);
    
    showLoader();
    
    setTimeout(() => {
        const module = MPI_MODULES.find(m => m.id === parseInt(moduleId));
        const tasks = getModuleTasks(moduleId);
        
        if (!tasks || tasks.length === 0) {
            moduleContent.innerHTML = `
                <div class="module-info">
                    <div class="module-header">
                        <h3>${module?.name || `Модуль ${moduleId}`}</h3>
                        <p class="module-description">${module?.description || 'MPI модулі'}</p>
                    </div>
                    <p>Тапсырмалар әзірленуде...</p>
                </div>
            `;
            hideLoader();
            return;
        }
        
        const completedCount = getCompletedCount(moduleId);
        const progressPercentage = Math.round((completedCount / tasks.length) * 100);
        
        moduleContent.innerHTML = `
            <div class="module-info">
                <div class="module-header">
                    <h3>${module?.name || `Модуль ${moduleId}`}</h3>
                    <p class="module-description">${module?.description || 'MPI модулі'}</p>
                </div>
                
                <div class="module-stats">
                    <div class="stat-card">
                        <div class="stat-number">${tasks.length}</div>
                        <div class="stat-label">тапсырма</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-number">${completedCount}</div>
                        <div class="stat-label">орындалды</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-number">${progressPercentage}%</div>
                        <div class="stat-label">прогресс</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-number">${moduleId}/6</div>
                        <div class="stat-label">модуль</div>
                    </div>
                </div>
            </div>
            
            <div class="tasks-container">
                <div class="tasks-header">
                    <h4>Тапсырмалар тізімі</h4>
                    <div class="tasks-filter">
                        <select class="form-control" id="tasksFilter">
                            <option value="all">Барлығы</option>
                            <option value="completed">Орындалғандар</option>
                            <option value="pending">Орындалмағандар</option>
                            <option value="easy">Қарапайым</option>
                            <option value="medium">Орташа</option>
                            <option value="hard">Күрделі</option>
                        </select>
                    </div>
                </div>
                
                <div class="task-grid" id="taskGrid">
                    ${tasks.map(task => `
                        <div class="task-card ${isTaskCompleted(task.id, moduleId) ? 'task-completed' : ''}" 
                             data-task-id="${task.id}" 
                             data-difficulty="${task.difficulty}">
                            <div class="task-header">
                                <div>
                                    <h4 class="task-title">${task.id}. ${task.name}</h4>
                                    <span class="task-meta">
                                        <span class="task-difficulty difficulty-${task.difficulty}">${getDifficultyText(task.difficulty)}</span>
                                        <span class="task-time"><i class="far fa-clock"></i> ${task.estimatedTime} мин</span>
                                    </span>
                                </div>
                                <span class="task-id">MPI-${task.id}</span>
                            </div>
                            <p class="task-description">${task.description}</p>
                            
                            ${task.input ? `
                            <div class="task-input-output">
                                <h5>Кіріс:</h5>
                                <p>${task.input}</p>
                            </div>
                            ` : ''}
                            
                            ${task.output ? `
                            <div class="task-input-output">
                                <h5>Шығыс:</h5>
                                <p>${task.output}</p>
                            </div>
                            ` : ''}
                            
                            ${task.hint ? `
                            <div class="task-hint">
                                <h5>Кеңес:</h5>
                                <p>${task.hint}</p>
                            </div>
                            ` : ''}
                            
                            <div class="task-status">
                                ${getTaskStatus(task.id, moduleId)}
                            </div>
                            
                            <div class="task-actions">
                                <button class="btn btn-primary btn-sm run-task-btn" 
                                        data-task="${task.id}" 
                                        data-module="${moduleId}">
                                    <i class="fas fa-play"></i> Іске қосу
                                </button>
                                <button class="btn btn-outline btn-sm view-code-btn"
                                        data-task="${task.id}" 
                                        data-module="${moduleId}">
                                    <i class="fas fa-code"></i> Кодты көру
                                </button>
                                <button class="btn btn-success btn-sm complete-task-btn"
                                        data-task="${task.id}" 
                                        data-module="${moduleId}"
                                        ${isTaskCompleted(task.id, moduleId) ? 'disabled' : ''}>
                                    <i class="fas fa-check"></i> ${isTaskCompleted(task.id, moduleId) ? 'Орындалды' : 'Орындалды деп белгілеу'}
                                </button>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
        
        // Добавить обработчики для кнопок задач
        moduleContent.querySelectorAll('.run-task-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const taskId = this.getAttribute('data-task');
                const moduleId = this.getAttribute('data-module');
                runMPITask(taskId, moduleId);
            });
        });
        
        moduleContent.querySelectorAll('.view-code-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const taskId = this.getAttribute('data-task');
                const moduleId = this.getAttribute('data-module');
                showTaskCode(taskId, moduleId);
            });
        });
        
        moduleContent.querySelectorAll('.complete-task-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const taskId = this.getAttribute('data-task');
                const moduleId = this.getAttribute('data-module');
                markTaskComplete(taskId, moduleId);
            });
        });
        
        // Добавить обработчик фильтра
        const filterSelect = document.getElementById('tasksFilter');
        if (filterSelect) {
            filterSelect.addEventListener('change', function() {
                filterTasks(this.value, moduleId);
            });
        }
        
        hideLoader();
    }, 500);
}

// Получить текст сложности
function getDifficultyText(difficulty) {
    const texts = {
        'easy': 'Қарапайым',
        'medium': 'Орташа',
        'hard': 'Күрделі'
    };
    return texts[difficulty] || difficulty;
}

// Проверка выполнения задачи
function isTaskCompleted(taskId, moduleId) {
    if (!appState.progress[moduleId]) return false;
    return appState.progress[moduleId][taskId]?.completed || false;
}

// Получить статус задачи
function getTaskStatus(taskId, moduleId) {
    if (!appState.progress[moduleId] || !appState.progress[moduleId][taskId]) {
        return '<span class="status-pending"><i class="far fa-circle"></i> Орындалмаған</span>';
    }
    
    const task = appState.progress[moduleId][taskId];
    if (task.completed) {
        return `
            <span class="status-completed">
                <i class="fas fa-check-circle"></i> Орындалды
                <small>${task.score || '100'}/100</small>
            </span>
        `;
    }
    
    return '<span class="status-in-progress"><i class="fas fa-spinner"></i> Орындалуда</span>';
}

// Получить количество выполненных задач
function getCompletedCount(moduleId) {
    if (!appState.progress[moduleId]) return 0;
    return Object.values(appState.progress[moduleId]).filter(task => task.completed).length;
}

// Запуск MPI кода
async function runMPICode(compiler) {
    const code = document.getElementById('codeEditor').value;
    const language = document.getElementById('languageSelect').value;
    const processCount = document.getElementById('processCount').value;
    const output = document.getElementById('compilerOutput');
    
    if (!code.trim()) {
        showNotification('Кодты енгізіңіз!', 'error');
        return;
    }
    
    if (!output) return;
    
    showLoader();
    
    try {
        // Симуляция выполнения
        const result = compiler.simulateExecution(code, language, processCount);
        
        output.innerHTML = `
            <div class="output-result">
                <div class="output-header">
                    <span><i class="fas fa-terminal"></i> MPI Program Output</span>
                    <span class="output-info">
                        <i class="fas fa-code"></i> ${language.toUpperCase()} | 
                        <i class="fas fa-microchip"></i> ${processCount} processes
                    </span>
                </div>
                <pre class="output-success">${result}</pre>
            </div>
        `;
        
        showNotification('MPI бағдарламасы сәтті орындалды!', 'success');
    } catch (error) {
        output.innerHTML = `
            <div class="output-result">
                <div class="output-header">
                    <span><i class="fas fa-exclamation-triangle"></i> Execution Error</span>
                </div>
                <pre class="output-error">${error.message}</pre>
            </div>
        `;
        showNotification('Орындау кезінде қате', 'error');
    } finally {
        hideLoader();
    }
}

// Проверка синтаксиса MPI
async function checkMPISyntax(compiler) {
    const code = document.getElementById('codeEditor').value;
    const language = document.getElementById('languageSelect').value;
    const output = document.getElementById('compilerOutput');
    
    if (!code.trim()) {
        showNotification('Кодты енгізіңіз!', 'error');
        return;
    }
    
    showLoader();
    
    setTimeout(() => {
        const result = compiler.checkSyntax(code, language);
        
        let outputHTML = `
            <div class="output-result">
                <div class="output-header">
                    <span><i class="fas fa-code"></i> Syntax Check Results</span>
                    <span class="output-info">
                        <i class="fas fa-language"></i> ${language.toUpperCase()} |
                        Score: ${result.score}/100
                    </span>
                </div>
        `;
        
        if (result.isValid) {
            outputHTML += `
                <div class="output-success">
                    <h4><i class="fas fa-check-circle"></i> Syntax check passed!</h4>
                    <p>Your MPI code has correct syntax.</p>
            `;
            
            if (result.warnings.length > 0) {
                outputHTML += `
                    <div class="output-warning">
                        <h5>Warnings:</h5>
                        <ul>
                            ${result.warnings.map(w => `<li>${w}</li>`).join('')}
                        </ul>
                    </div>
                `;
            }
            
            outputHTML += `</div>`;
        } else {
            outputHTML += `
                <div class="output-error">
                    <h4><i class="fas fa-times-circle"></i> Syntax check failed!</h4>
                    
                    <h5>Errors:</h5>
                    <ul>
                        ${result.errors.map(e => `<li>${e}</li>`).join('')}
                    </ul>
                    
                    ${result.warnings.length > 0 ? `
                    <h5>Warnings:</h5>
                    <ul>
                        ${result.warnings.map(w => `<li>${w}</li>`).join('')}
                    </ul>
                    ` : ''}
                </div>
            `;
        }
        
        outputHTML += `</div>`;
        output.innerHTML = outputHTML;
        
        hideLoader();
        
        showNotification(result.isValid ? 
            'Синтаксис тексеру сәтті өтті!' : 
            'Синтаксис қателері табылды!', 
            result.isValid ? 'success' : 'error');
    }, 1000);
}

// Сохранение кода
function saveMPICode() {
    const code = document.getElementById('codeEditor').value;
    const language = document.getElementById('languageSelect').value;
    
    if (!code.trim()) {
        showNotification('Кодты енгізіңіз!', 'error');
        return;
    }
    
    let extension = '';
    switch(language) {
        case 'c': extension = 'c'; break;
        case 'cpp': extension = 'cpp'; break;
        case 'python': extension = 'py'; break;
        case 'java': extension = 'java'; break;
        default: extension = 'txt';
    }
    
    const filename = `mpi_program_${Date.now()}.${extension}`;
    const blob = new Blob([code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    showNotification(`Код ${filename} файлына сақталды!`, 'success');
}

// Загрузка примера
function loadExample(compiler) {
    const languageSelect = document.getElementById('languageSelect');
    const codeEditor = document.getElementById('codeEditor');
    
    if (!languageSelect || !codeEditor) return;
    
    const language = languageSelect.value;
    codeEditor.value = compiler.getExample(language);
    
    showNotification(`${language.toUpperCase()} мысалы жүктелді`, 'success');
}

// Форматирование кода
function formatMPICode(compiler) {
    const codeEditor = document.getElementById('codeEditor');
    const languageSelect = document.getElementById('languageSelect');
    
    if (!codeEditor || !languageSelect) return;
    
    const code = codeEditor.value;
    const language = languageSelect.value;
    
    const formattedCode = compiler.formatCode(code, language);
    codeEditor.value = formattedCode;
    
    showNotification('Код форматталды', 'success');
}

// Очистка редактора кода
function clearCodeEditor() {
    const codeEditor = document.getElementById('codeEditor');
    if (codeEditor) {
        codeEditor.value = '';
        showNotification('Код редакторы тазаланды', 'info');
    }
}

// Очистка вывода
function clearOutput() {
    const output = document.getElementById('compilerOutput');
    if (!output) return;
    
    output.innerHTML = `
        <div class="output-placeholder">
            <i class="fas fa-terminal"></i>
            <p>MPI код нәтижесі осы жерде пайда болады</p>
            <p>Компиляция нәтижелері мен жаңылғандар...</p>
        </div>
    `;
}

// Инициализация теории
function initTheory() {
    document.querySelectorAll('.theory-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const theoryId = this.getAttribute('data-theory');
            loadTheory(theoryId);
        });
    });
}

// Загрузка теории
function loadTheory(theoryId) {
    const content = document.getElementById('theoryContent');
    if (!content) return;
    
    const theories = {
        history: {
            title: 'MPI Тарихы',
            content: `
                <div class="theory-detail">
                    <h2>MPI (Message Passing Interface) Тарихы</h2>
                    
                    <div class="theory-section">
                        <h3>Даму кезеңдері</h3>
                        <p>MPI - параллельдік бағдарламалау үшін стандарт, алғаш рет 1994 жылы енгізілді.</p>
                        
                        <ul>
                            <li><strong>1994</strong> - MPI-1 стандарты шықты</li>
                            <li><strong>1997</strong> - MPI-2 стандарты (қосымша функциялар)</li>
                            <li><strong>2012</strong> - MPI-3 стандарты (жаңартылған)</li>
                            <li><strong>2021</strong> - MPI-4 стандарты (ағымдағы)</li>
                        </ul>
                    </div>
                </div>
            `
        },
        architecture: {
            title: 'MPI Архитектурасы',
            content: `
                <div class="theory-detail">
                    <h2>MPI Архитектурасы</h2>
                    
                    <div class="theory-section">
                        <h3>Негізгі ұғымдар</h3>
                        
                        <ul>
                            <li><strong>Процесс</strong> - MPI бағдарламасының жеке бірлігі</li>
                            <li><strong>Ранг</strong> - Процестің бірегей идентификаторы</li>
                            <li><strong>Коммуникатор</strong> - Процесстер тобы</li>
                            <li><strong>Хабар</strong> - Процесстер арасындағы деректер</li>
                        </ul>
                    </div>
                </div>
            `
        },
        communication: {
            title: 'Хабар алмасу',
            content: `
                <div class="theory-detail">
                    <h2>MPI Хабар Алмасу</h2>
                    
                    <div class="theory-section">
                        <h3>Операция түрлері</h3>
                        
                        <ul>
                            <li><strong>Точка-точка</strong> - MPI_Send, MPI_Recv</li>
                            <li><strong>Коллективті</strong> - MPI_Bcast, MPI_Reduce</li>
                            <li><strong>Синхронды</strong> - Блокталатын операциялар</li>
                            <li><strong>Асинхронды</strong> - Блоктамайтын операциялар</li>
                        </ul>
                    </div>
                </div>
            `
        },
        laws: {
            title: 'Параллельдік заңдары',
            content: `
                <div class="theory-detail">
                    <h2>Параллельдік Есептеу Заңдары</h2>
                    
                    <div class="theory-section">
                        <h3>Амдал заңы</h3>
                        <p>Бағдарламаның жеделдету коэффициенті: S = 1 / (α + (1-α)/p)</p>
                        
                        <h3>Густавсон заңы</h3>
                        <p>Мәселе өлшемі процесстер санымен бірге өседі</p>
                    </div>
                </div>
            `
        }
    };
    
    const theory = theories[theoryId] || theories.history;
    content.innerHTML = theory.content;
    
    // Прокрутить к теории
    content.scrollIntoView({ behavior: 'smooth' });
}

// Запуск задачи MPI
function runMPITask(taskId, moduleId) {
    console.log('Запуск задачи:', taskId, 'модуль:', moduleId);
    
    showLoader();
    
    setTimeout(() => {
        const task = getTask(taskId, moduleId);
        if (!task) {
            showNotification('Тапсырма табылмады', 'error');
            hideLoader();
            return;
        }
        
        const result = `
=== MPI Task ${taskId} Execution ===
Task: ${task.name}
Module: ${moduleId}
Time: ${new Date().toLocaleTimeString()}
Student: ${appState.user ? appState.user.name : 'Anonymous'}

Execution started...
Initializing MPI with 4 processes

Process 0: Initialized successfully
Process 1: Initialized successfully  
Process 2: Initialized successfully
Process 3: Initialized successfully

=== Communication Pattern ===
Using ${task.difficulty} level operations
${getTaskSpecificOutput(taskId)}

=== Results ===
Task executed successfully!
Time taken: ${task.estimatedTime} minutes (simulated)
Memory usage: ${Math.floor(Math.random() * 50 + 20)} MB
Score: ${Math.floor(Math.random() * 20 + 80)}/100

=== Test Case Verification ===
${task.testCase || 'Test case passed'}

=== Task Completed ===
`;
        
        showNotification(`Тапсырма ${taskId} орындалды!`, 'success');
        hideLoader();
        
        // Показать результат в модальном окне
        showResultModal(result, taskId, task.name);
    }, 1500);
}

// Генерация специфичного вывода для задачи
function getTaskSpecificOutput(taskId) {
    switch(parseInt(taskId)) {
        case 1:
            return "Output: Process 0 of 4\nProcess 1 of 4\nProcess 2 of 4\nProcess 3 of 4";
        case 2:
            return "Output: Process 0 is even\nProcess 1 is odd\nProcess 2 is even\nProcess 3 is odd";
        case 3:
            return "Output: Process 0 sent 100\nProcess 1 received 100\nProcess 2 received 101\nProcess 3 received 102";
        case 11:
            return "Output: All processes received value: 42 from process 0";
        case 12:
            return "Output: Array scattered successfully\nEach process received 2 elements";
        default:
            return "Standard MPI operations completed";
    }
}

// Показать модальное окно с результатом
function showResultModal(result, taskId, taskName) {
    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.innerHTML = `
        <div class="modal-content modal-lg">
            <div class="modal-header">
                <h3><i class="fas fa-tasks"></i> Тапсырма ${taskId}: ${taskName || 'Нәтиже'}</h3>
                <button class="modal-close">&times;</button>
            </div>
            <div class="modal-body">
                <div class="result-content">
                    <pre>${result}</pre>
                </div>
                <div class="modal-actions">
                    <button class="btn btn-primary download-result-btn">
                        <i class="fas fa-download"></i> Нәтижені жүктеу
                    </button>
                    <button class="btn btn-success mark-complete-btn">
                        <i class="fas fa-check-circle"></i> Тапсырманы орындалды деп белгілеу
                    </button>
                    <button class="btn btn-outline close-modal-btn">
                        <i class="fas fa-times"></i> Жабу
                    </button>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Добавить обработчики
    modal.querySelector('.modal-close').addEventListener('click', () => {
        modal.remove();
    });
    
    modal.querySelector('.close-modal-btn').addEventListener('click', () => {
        modal.remove();
    });
    
    modal.querySelector('.download-result-btn').addEventListener('click', () => {
        downloadResult(result, taskId);
    });
    
    modal.querySelector('.mark-complete-btn').addEventListener('click', () => {
        markTaskComplete(taskId, appState.currentModule);
        modal.remove();
    });
    
    // Клик вне модального окна
    modal.addEventListener('click', function(e) {
        if (e.target === this) {
            this.remove();
        }
    });
}

// Скачать результат
function downloadResult(result, taskId) {
    const blob = new Blob([result], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `MPI_Task_${taskId}_result_${Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    showNotification('Нәтиже файлға жүктелді!', 'success');
}

// Показать код задачи
function showTaskCode(taskId, moduleId) {
    const task = getTask(taskId, moduleId);
    if (!task) {
        showNotification('Тапсырма табылмады', 'error');
        return;
    }
    
    const code = appState.mpiCompiler.generateTaskCode(taskId, moduleId, 'c');
    
    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3><i class="fas fa-code"></i> Тапсырма ${taskId}: ${task.name}</h3>
                <button class="modal-close">&times;</button>
            </div>
            <div class="modal-body">
                <div class="code-info">
                    <p><strong>Модуль:</strong> ${moduleId}</p>
                    <p><strong>Қиындық:</strong> ${getDifficultyText(task.difficulty)}</p>
                    <p><strong>Уақыт:</strong> ${task.estimatedTime} минут</p>
                </div>
                <div class="code-block">
                    <pre><code class="language-c">${code}</code></pre>
                </div>
                <div class="task-description-box">
                    <h5>Сипаттама:</h5>
                    <p>${task.description}</p>
                    ${task.hint ? `<h5>Кеңес:</h5><p>${task.hint}</p>` : ''}
                </div>
                <div class="modal-actions">
                    <button class="btn btn-primary copy-code-btn">
                        <i class="fas fa-copy"></i> Кодты көшіру
                    </button>
                    <button class="btn btn-success load-to-editor-btn">
                        <i class="fas fa-edit"></i> Редакторға жүктеу
                    </button>
                    <button class="btn btn-outline close-modal-btn">
                        <i class="fas fa-times"></i> Жабу
                    </button>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Добавить обработчики
    modal.querySelector('.modal-close').addEventListener('click', () => {
        modal.remove();
    });
    
    modal.querySelector('.close-modal-btn').addEventListener('click', () => {
        modal.remove();
    });
    
    modal.querySelector('.copy-code-btn').addEventListener('click', () => {
        copyToClipboard(code);
    });
    
    modal.querySelector('.load-to-editor-btn').addEventListener('click', () => {
        loadCodeToEditor(code);
        modal.remove();
        showSection('compiler');
    });
    
    // Клик вне модального окна
    modal.addEventListener('click', function(e) {
        if (e.target === this) {
            this.remove();
        }
    });
    
    // Подсветка синтаксиса
    if (window.hljs) {
        hljs.highlightAll();
    }
}

// Копировать в буфер обмена
function copyToClipboard(text) {
    navigator.clipboard.writeText(text)
        .then(() => {
            showNotification('Код буферге көшірілді!', 'success');
        })
        .catch(err => {
            console.error('Ошибка копирования:', err);
            showNotification('Көшіру сәтсіз аяқталды', 'error');
        });
}

// Загрузить код в редактор
function loadCodeToEditor(code) {
    const codeEditor = document.getElementById('codeEditor');
    if (codeEditor) {
        codeEditor.value = code;
        showNotification('Код редакторға жүктелді!', 'success');
    }
}

// Отметить задачу как выполненную
function markTaskComplete(taskId, moduleId) {
    if (!appState.progress[moduleId]) {
        appState.progress[moduleId] = {};
    }
    
    const task = getTask(taskId, moduleId);
    const score = task ? Math.floor(Math.random() * 20 + 80) : 100;
    
    appState.progress[moduleId][taskId] = {
        completed: true,
        date: new Date().toISOString(),
        time: Math.floor(Math.random() * 30) + 10,
        score: score,
        attempts: Math.floor(Math.random() * 3) + 1
    };
    
    localStorage.setItem('mpi_progress', JSON.stringify(appState.progress));
    
    showNotification(`Тапсырма ${taskId} орындалды деп белгіленді! Балл: ${score}/100`, 'success');
    
    // Обновить UI если нужно
    if (appState.currentSection === 'modules' && 
        appState.currentModule === parseInt(moduleId)) {
        loadModule(moduleId);
        updateHomeProgress();
    }
}

// Фильтрация задач
function filterTasks(filter, moduleId) {
    const tasks = document.querySelectorAll('.task-card');
    if (tasks.length === 0) return;
    
    tasks.forEach(task => {
        const difficulty = task.getAttribute('data-difficulty');
        const taskId = parseInt(task.querySelector('.task-id')?.textContent.replace('MPI-', '') || 0);
        const isCompleted = task.classList.contains('task-completed');
        
        let show = true;
        
        switch(filter) {
            case 'completed':
                show = isCompleted;
                break;
            case 'pending':
                show = !isCompleted;
                break;
            case 'easy':
                show = difficulty === 'easy';
                break;
            case 'medium':
                show = difficulty === 'medium';
                break;
            case 'hard':
                show = difficulty === 'hard';
                break;
            // 'all' - показывать все
        }
        
        task.style.display = show ? 'block' : 'none';
    });
}

// Показать профиль пользователя
function showUserProfile() {
    if (!appState.user) return;
    
    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3><i class="fas fa-user-graduate"></i> Студент профилі</h3>
                <button class="modal-close">&times;</button>
            </div>
            <div class="modal-body">
                <div class="profile-info">
                    <div class="profile-header">
                        <div class="avatar">
                            <i class="fas fa-user-circle"></i>
                        </div>
                        <div class="profile-details">
                            <h4>${appState.user.name}</h4>
                            <p class="department">${appState.user.department}</p>
                        </div>
                    </div>
                    
                    <div class="profile-stats">
                        <div class="stat">
                            <span class="stat-label">Статус:</span>
                            <span class="stat-value badge">${appState.user.role === 'admin' ? 'Оқытушы' : 'Студент'}</span>
                        </div>
                        <div class="stat">
                            <span class="stat-label">Орташа балл:</span>
                            <span class="stat-value">${appState.user.gpa}</span>
                        </div>
                    </div>
                    
                    <div class="profile-progress">
                        <h5>MPI Курсының прогрессі:</h5>
                        <div class="progress-summary">
                            ${generateProgressSummary()}
                        </div>
                    </div>
                    
                    <div class="profile-actions">
                        <button class="btn btn-outline" onclick="exportProgress()">
                            <i class="fas fa-download"></i> Прогресті экспорттау
                        </button>
                        <button class="btn btn-outline" onclick="logoutUser()">
                            <i class="fas fa-sign-out-alt"></i> Шығу
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Добавить обработчик закрытия
    modal.querySelector('.modal-close').addEventListener('click', () => {
        modal.remove();
    });
    
    // Клик вне модального окна
    modal.addEventListener('click', function(e) {
        if (e.target === this) {
            this.remove();
        }
    });
}

// Генерация сводки прогресса
function generateProgressSummary() {
    let totalTasks = 0;
    let completedTasks = 0;
    let totalScore = 0;
    
    for (const moduleId in appState.progress) {
        const moduleTasks = appState.progress[moduleId];
        for (const taskId in moduleTasks) {
            totalTasks++;
            const task = moduleTasks[taskId];
            if (task.completed) {
                completedTasks++;
                totalScore += task.score || 0;
            }
        }
    }
    
    const avgScore = completedTasks > 0 ? Math.round(totalScore / completedTasks) : 0;
    const percentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
    
    return `
        <div class="progress-overall">
            <div class="progress-bar">
                <div class="progress-fill" style="width: ${percentage}%"></div>
            </div>
            <div class="progress-text">
                <span>${completedTasks} / ${totalTasks} тапсырма</span>
                <span>${percentage}%</span>
            </div>
            <div class="progress-details">
                <p>Орташа балл: ${avgScore}/100</p>
            </div>
        </div>
    `;
}

// Экспорт прогресса
function exportProgress() {
    const progressData = {
        student: appState.user ? appState.user.name : 'Студент',
        exportDate: new Date().toISOString(),
        progress: appState.progress,
        summary: {
            totalTasks: 60,
            completedTasks: Object.values(appState.progress).reduce((sum, module) => 
                sum + Object.values(module).filter(task => task.completed).length, 0),
            averageScore: 0
        }
    };
    
    // Расчет среднего балла
    let totalScore = 0;
    let completedCount = 0;
    
    for (const moduleId in appState.progress) {
        const moduleTasks = appState.progress[moduleId];
        for (const taskId in moduleTasks) {
            const task = moduleTasks[taskId];
            if (task.completed) {
                totalScore += task.score || 0;
                completedCount++;
            }
        }
    }
    
    progressData.summary.averageScore = completedCount > 0 ? Math.round(totalScore / completedCount) : 0;
    
    const blob = new Blob([JSON.stringify(progressData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `MPI_Progress_${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    showNotification('MPI прогрессі экспортталды!', 'success');
}

// Выход пользователя
function logoutUser() {
    appState.user = null;
    localStorage.removeItem('mpi_user');
    location.reload();
}

// Показать уведомление
function showNotification(message, type = 'info') {
    // Удалить старые уведомления
    document.querySelectorAll('.notification').forEach(n => n.remove());
    
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-${type === 'success' ? 'check-circle' : 
                             type === 'error' ? 'exclamation-circle' : 
                             type === 'warning' ? 'exclamation-triangle' : 
                             'info-circle'}"></i>
            <span>${message}</span>
        </div>
        <button class="notification-close">
            &times;
        </button>
    `;
    
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: ${type === 'success' ? '#28a745' : 
                     type === 'error' ? '#dc3545' : 
                     type === 'warning' ? '#ffc107' : 
                     '#0056b3'};
        color: white;
        padding: 15px 20px;
        border-radius: 8px;
        display: flex;
        align-items: center;
        gap: 15px;
        z-index: 10000;
        min-width: 300px;
        max-width: 400px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.2);
        animation: notificationSlideIn 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    // Добавить обработчик закрытия
    notification.querySelector('.notification-close').addEventListener('click', () => {
        notification.remove();
    });
    
    setTimeout(() => {
        if (notification.parentNode) {
            notification.style.animation = 'notificationSlideOut 0.3s ease';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.remove();
                }
            }, 300);
        }
    }, 5000);
    
    // Добавить стили для анимаций если их нет
    if (!document.querySelector('#notification-styles')) {
        const style = document.createElement('style');
        style.id = 'notification-styles';
        style.textContent = `
            @keyframes notificationSlideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
            @keyframes notificationSlideOut {
                from { transform: translateX(0); opacity: 1; }
                to { transform: translateX(100%); opacity: 0; }
            }
            .notification-close {
                background: none;
                border: none;
                color: white;
                font-size: 20px;
                cursor: pointer;
                padding: 0;
                margin: 0;
            }
        `;
        document.head.appendChild(style);
    }
}

// Показать загрузчик
function showLoader() {
    const loader = document.getElementById('loader');
    if (loader) {
        loader.classList.add('active');
    }
}

// Скрыть загрузчик
function hideLoader() {
    const loader = document.getElementById('loader');
    if (loader) {
        loader.classList.remove('active');
    }
}

// Глобальные функции
window.showSection = showSection;
window.loadModule = loadModule;
window.runMPITask = runMPITask;
window.showTaskCode = showTaskCode;
window.markTaskComplete = markTaskComplete;
window.copyToClipboard = copyToClipboard;
window.filterTasks = filterTasks;
window.exportProgress = exportProgress;
window.showUserProfile = showUserProfile;
window.logoutUser = logoutUser;

// Инициализация при загрузке
window.onload = function() {
    // Автоматическая прокрутка к якорю если есть
    const hash = window.location.hash;
    if (hash) {
        const section = hash.substring(1);
        setTimeout(() => showSection(section), 100);
    }
};