const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000;

// Middleware
app.use(express.static(__dirname));
app.use(express.json());

// Главная страница
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// API для АТУ студентов
app.post('/api/atu/login', (req, res) => {
    const { username, password } = req.body;
    
    // Симуляция проверки студента АТУ
    if (username && password) {
        // Проверка формата АТУ ID
        if (username.match(/АТУ\/\d{4}\/\d+/)) {
            res.json({
                success: true,
                user: {
                    id: Date.now(),
                    username: username,
                    name: `АТУ Студент ${username.split('/')[2]}`,
                    role: 'student',
                    department: 'Ақпараттық технологиялар',
                    enrollmentYear: username.split('/')[1],
                    atuId: username
                }
            });
        } else {
            res.json({
                success: false,
                message: 'АТУ студенттік нөмірі дұрыс емес'
            });
        }
    } else {
        res.json({
            success: false,
            message: 'Пайдаланушы аты мен құпия сөзді енгізіңіз'
        });
    }
});

// API для сохранения прогресса АТУ
app.post('/api/atu/progress', (req, res) => {
    const { studentId, progress } = req.body;
    
    // Сохранить в файл
    const progressFile = `progress_${studentId}.json`;
    fs.writeFileSync(progressFile, JSON.stringify(progress, null, 2));
    
    res.json({ 
        success: true, 
        message: 'Алматы технологиялық университеті - Прогресс сақталды',
        file: progressFile
    });
});

// API для получения прогресса АТУ
app.get('/api/atu/progress/:studentId', (req, res) => {
    const studentId = req.params.studentId;
    const progressFile = `progress_${studentId}.json`;
    
    try {
        const data = fs.readFileSync(progressFile, 'utf8');
        res.json(JSON.parse(data));
    } catch (error) {
        res.json({});
    }
});

// API для MPI компиляции (симуляция)
app.post('/api/atu/compile', (req, res) => {
    const { code, language, options } = req.body;
    
    // Симуляция компиляции
    setTimeout(() => {
        res.json({
            success: true,
            output: `=== Алматы технологиялық университеті - Компиляция Нәтижесі ===\n` +
                   `Тіл: ${language}\n` +
                   `Код өлшемі: ${code.length} байт\n` +
                   `Компиляция уақыты: ${(Math.random() * 2).toFixed(3)} секунд\n` +
                   `Қателер: 0\n` +
                   `Ескертулер: ${Math.floor(Math.random() * 3)}\n` +
                   `Әзірленген файл: atu_mpi_program\n` +
                   `Өлшемі: ${(code.length / 1024).toFixed(1)} KB\n\n` +
                   `АТУ - Компиляция сәтті аяқталды!`
        });
    }, 1000);
});

// API для MPI выполнения (симуляция)
app.post('/api/atu/execute', (req, res) => {
    const { code, language, processes } = req.body;
    
    // Симуляция выполнения
    setTimeout(() => {
        let output = `=== Алматы технологиялық университеті - MPI Орындау Нәтижесі ===\n`;
        output += `Уақыт: ${new Date().toLocaleTimeString('kk-KZ')}\n`;
        output += `Тіл: ${language}\n`;
        output += `Процессер саны: ${processes}\n\n`;
        
        for (let i = 0; i < processes; i++) {
            output += `[Процесс ${i}] MPI_Init сәтті\n`;
            output += `[Процесс ${i}] Ранг: ${i}\n`;
            
            if (i === 0) {
                output += `[Процесс ${i}] АТУ Мастер процессі\n`;
            } else {
                output += `[Процесс ${i}] АТУ Worker процессі\n`;
            }
            
            output += `[Процесс ${i}] Нәтиже: ${(Math.random() * 100).toFixed(2)}\n\n`;
        }
        
        output += `=== Аяқталды ===\n`;
        output += `Жалпы уақыт: ${(Math.random() * 0.5).toFixed(3)} секунд\n`;
        output += `Өнімділік: ${Math.floor(Math.random() * 20 + 80)}%\n`;
        output += `АТУ - Сәтті аяқталды`;
        
        res.json({
            success: true,
            output: output
        });
    }, 1500);
});

// Запуск сервера
app.listen(PORT, () => {
    console.log(`=== Алматы технологиялық университеті ===`);
    console.log(`АТУ MPI Платформасы іске қосылды`);
    console.log(`Адрес: http://localhost:${PORT}`);
    console.log(`Қолданыстағы платформаны браузерде ашыңыз`);
    console.log(`=========================================`);
});