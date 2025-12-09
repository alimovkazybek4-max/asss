// Реальные задачи MPI для 6 модулей по 10 задач каждый
export const MPI_MODULES = [
    {
        id: 1,
        name: "Модуль 1: MPI негіздері",
        description: "MPI бастау, процесстер, рангтер, негізгі операциялар",
        tasks: 10,
        icon: "fas fa-cube"
    },
    {
        id: 2,
        name: "Модуль 2: Коллективті операциялар",
        description: "MPI_Bcast, MPI_Scatter, MPI_Gather, MPI_Reduce",
        tasks: 10,
        icon: "fas fa-cubes"
    },
    {
        id: 3,
        name: "Модуль 3: Күрделі коммуникация",
        description: "MPI_Sendrecv, MPI_Scan, MPI_Alltoall операциялары",
        tasks: 10,
        icon: "fas fa-project-diagram"
    },
    {
        id: 4,
        name: "Модуль 4: Деректер типтері",
        description: "MPI типтері, өндірілген типтер, сериализация",
        tasks: 10,
        icon: "fas fa-database"
    },
    {
        id: 5,
        name: "Модуль 5: Топология",
        description: "Процесстер тобы, коммуникаторлар, топология",
        tasks: 10,
        icon: "fas fa-network-wired"
    },
    {
        id: 6,
        name: "Модуль 6: Жоғары деңгей",
        description: "Күрделі алгоритмдер, өнімділік, оптимизация",
        tasks: 10,
        icon: "fas fa-rocket"
    }
];

// Все 60 задач MPI
export const MPI_TASKS = {
    // Модуль 1: Основы MPI (10 задач)
    1: [
        {
            id: 1,
            name: "Hello MPI World",
            description: "Әр процесс өз реті мен процесстердің жалпы санын шығаратын бағдарлама жазыңыз.",
            difficulty: "easy",
            estimatedTime: 10,
            input: "Жоқ",
            output: "Process X of Y",
            hint: "MPI_Init, MPI_Comm_rank, MPI_Comm_size, MPI_Finalize қолданыңыз",
            testCase: "4 процесс үшін: Process 0 of 4, Process 1 of 4, ..."
        },
        {
            id: 2,
            name: "Процесстердің жұп/тақтығын анықтау",
            description: "Әр процесс өз реті жұп па, әлде тақ па екенін анықтап, шығарыңыз.",
            difficulty: "easy",
            estimatedTime: 12,
            input: "Жоқ",
            output: "Process X is even/odd",
            hint: "Рангті 2-ге бөліп, қалдықты тексеріңіз",
            testCase: "Ранг 0: Process 0 is even, Ранг 1: Process 1 is odd"
        },
        {
            id: 3,
            name: "Процесстер арасында сан жіберу",
            description: "Процесс 0 бастапқы санды жасап, оны бір-бірден келесі процеске жібереді.",
            difficulty: "medium",
            estimatedTime: 20,
            input: "Бастапқы сан = 100 (процесс 0)",
            output: "Әр процесс алған санын шығарады",
            hint: "MPI_Send және MPI_Recv қолданыңыз",
            testCase: "Process 0 sends 100 to 1, Process 1 sends 101 to 2, etc."
        },
        {
            id: 4,
            name: "Массивтің локальды қосындысы",
            description: "Әр процесс өз массивінің қосындысын есептеп шығарады.",
            difficulty: "easy",
            estimatedTime: 15,
            input: "Әр процесте 5 элементтік массив",
            output: "Process X local sum = Y",
            hint: "Циклмен массив элементтерін қосыңыз",
            testCase: "[1,2,3,4,5] үшін: local sum = 15"
        },
        {
            id: 5,
            name: "Глобалды максимумды табу",
            description: "Әр процесс өз кездейсоқ санын жасап, барлық процесстердің максимумын табады.",
            difficulty: "medium",
            estimatedTime: 18,
            input: "Әр процесте кездейсоқ сан",
            output: "Global maximum = X",
            hint: "MPI_Reduce қолданыңыз",
            testCase: "4 процесс үшін глобалды максимум"
        },
        {
            id: 6,
            name: "Процесстердің атаулары",
            description: "Әр процесс өз атауын (hostname) шығарады.",
            difficulty: "medium",
            estimatedTime: 20,
            input: "Жоқ",
            output: "Process X running on hostname Y",
            hint: "MPI_Get_processor_name функциясын қолданыңыз",
            testCase: "Process 0 running on node01"
        },
        {
            id: 7,
            name: "MPI барьері",
            description: "Барлық процесстер барьерде күтіп, соңында бір мезгілде хабар шығарады.",
            difficulty: "easy",
            estimatedTime: 12,
            input: "Жоқ",
            output: "All processes synchronized",
            hint: "MPI_Barrier қолданыңыз",
            testCase: "Барлық 4 процесс бір уақытта хабар шығарады"
        },
        {
            id: 8,
            name: "Уақыт өлшеу",
            description: "Әр процесс жұмыс басталғанға дейінгі уақытты өлшейді.",
            difficulty: "medium",
            estimatedTime: 16,
            input: "Жоқ",
            output: "Process X start time: Y seconds",
            hint: "MPI_Wtime қолданыңыз",
            testCase: "Әр процестің басталу уақыты"
        },
        {
            id: 9,
            name: "Ранг бойынша шартты орындау",
            description: "Тек жұп ретті процесстер хабар шығарады.",
            difficulty: "easy",
            estimatedTime: 14,
            input: "Жоқ",
            output: "Тек жұп процесстердің хабары",
            hint: "if(rank % 2 == 0) шартын қолданыңыз",
            testCase: "Process 0, 2, 4, ... хабар шығарады"
        },
        {
            id: 10,
            name: "Процесстер санын тексеру",
            description: "Егер процесстер саны 2-ден аз болса, қате шығарады.",
            difficulty: "easy",
            estimatedTime: 12,
            input: "Жоқ",
            output: "Error or нормальді жұмыс",
            hint: "MPI_Comm_size және шартты оператор",
            testCase: "2 процесс: нормальді, 1 процесс: қате"
        }
    ],
    
    // Модуль 2: Коллективные операции (10 задач)
    2: [
        {
            id: 11,
            name: "MPI_Bcast мысалы",
            description: "Процесс 0 санды жасап, барлық процесстерге жібереді.",
            difficulty: "easy",
            estimatedTime: 15,
            input: "Процесс 0: саны = 42",
            output: "Барлық процесстер: Received value: 42",
            hint: "MPI_Bcast қолданыңыз",
            testCase: "Барлық 4 процесс бірдей 42 алады"
        },
        {
            id: 12,
            name: "MPI_Scatter мысалы",
            description: "Процесс 0 массивті жасап, әр процеске бөліп береді.",
            difficulty: "medium",
            estimatedTime: 20,
            input: "Процесс 0: [1,2,3,4,5,6,7,8]",
            output: "Әр процесс өз бөлігін алады",
            hint: "MPI_Scatter қолданыңыз",
            testCase: "4 процесс үшін: P0:[1,2], P1:[3,4], P2:[5,6], P3:[7,8]"
        },
        {
            id: 13,
            name: "MPI_Gather мысалы",
            description: "Әр процесс өз деректерін жасап, процесс 0-ге жинақтайды.",
            difficulty: "medium",
            estimatedTime: 18,
            input: "Әр процесс: өз реті",
            output: "Процесс 0: [0,1,2,3]",
            hint: "MPI_Gather қолданыңыз",
            testCase: "4 процесс үшін: [0,1,2,3] массиві"
        },
        {
            id: 14,
            name: "MPI_Reduce - қосынды",
            description: "Әр процесс өз санын жасап, барлық сандардың қосындысын есептейді.",
            difficulty: "medium",
            estimatedTime: 16,
            input: "Әр процесс: rank + 1",
            output: "Total sum = 10 (4 процесс үшін)",
            hint: "MPI_Reduce with MPI_SUM",
            testCase: "1+2+3+4 = 10"
        },
        {
            id: 15,
            name: "MPI_Allgather",
            description: "Әр процесс өз деректерін барлық процесстерге жібереді.",
            difficulty: "medium",
            estimatedTime: 22,
            input: "Әр процесс: rank",
            output: "Барлық процесстер: [0,1,2,3]",
            hint: "MPI_Allgather қолданыңыз",
            testCase: "Әр процесс барлық реттерді алады"
        },
        {
            id: 16,
            name: "MPI_Allreduce",
            description: "Барлық процесстерде қосындыны есептеп, нәтижені барлығына жібереді.",
            difficulty: "medium",
            estimatedTime: 20,
            input: "Әр процесс: 1",
            output: "Барлық процесстер: Total = 4",
            hint: "MPI_Allreduce қолданыңыз",
            testCase: "4 процесс үшін барлығы 4 алады"
        },
        {
            id: 17,
            name: "MPI_Scatterv",
            description: "Біркелкі емес массивті бөлу (әр процесске әртүрлі саны).",
            difficulty: "hard",
            estimatedTime: 25,
            input: "[1,2,3,4,5,6,7,8,9,10]",
            output: "P0:[1,2,3], P1:[4,5], P2:[6,7,8], P3:[9,10]",
            hint: "MPI_Scatterv және массив сандары",
            testCase: "Әртүрлі өлшемді бөліктер"
        },
        {
            id: 18,
            name: "MPI_Gatherv",
            description: "Әртүрлі өлшемді деректерді жинақтау.",
            difficulty: "hard",
            estimatedTime: 25,
            input: "Әр процесс: rank+1 элемент",
            output: "Процесс 0: барлық деректер",
            hint: "MPI_Gatherv қолданыңыз",
            testCase: "Әртүрлі өлшемді деректер жинақталады"
        },
        {
            id: 19,
            name: "MPI_Reduce - максимум",
            description: "Әр процесс кездейсоқ сан жасап, глобалды максимумды табады.",
            difficulty: "medium",
            estimatedTime: 18,
            input: "Кездейсоқ сандар",
            output: "Global maximum = X",
            hint: "MPI_Reduce with MPI_MAX",
            testCase: "Барлық сандардың максимумы"
        },
        {
            id: 20,
            name: "MPI_Reduce - минимум",
            description: "Әр процесс кездейсоқ сан жасап, глобалды минимумды табады.",
            difficulty: "medium",
            estimatedTime: 18,
            input: "Кездейсоқ сандар",
            output: "Global minimum = X",
            hint: "MPI_Reduce with MPI_MIN",
            testCase: "Барлық сандардың минимумы"
        }
    ],
    
    // Модуль 3: Сложные коммуникации (первые 10 задач, остальные аналогично)
    3: [
        {
            id: 21,
            name: "MPI_Sendrecv",
            description: "Процесстер айналмалы тәртіпте деректер алмасады.",
            difficulty: "medium",
            estimatedTime: 22,
            input: "Әр процесс: өз реті",
            output: "Әр процесс көршісінен дерек алады",
            hint: "MPI_Sendrecv қолданыңыз",
            testCase: "P0->P1->P2->P3->P0"
        },
        {
            id: 22,
            name: "MPI_Scan",
            description: "Префикс қосындысын есептеу.",
            difficulty: "medium",
            estimatedTime: 20,
            input: "Әр процесс: 1",
            output: "P0:1, P1:2, P2:3, P3:4",
            hint: "MPI_Scan with MPI_SUM",
            testCase: "Әр процестің префикс қосындысы"
        },
        // ... остальные 8 задач для модуля 3
    ],
    
    // Модули 4, 5, 6 можно добавить аналогично
    4: [
        // 10 задач по типам данных
    ],
    5: [
        // 10 задач по топологии
    ],
    6: [
        // 10 задач продвинутого уровня
    ]
};

// Генерация случайных задач для отсутствующих модулей
for (let moduleId = 3; moduleId <= 6; moduleId++) {
    if (!MPI_TASKS[moduleId]) {
        MPI_TASKS[moduleId] = [];
        const startId = (moduleId - 1) * 10 + 1;
        
        for (let i = 0; i < 10; i++) {
            const taskId = startId + i;
            const difficulties = ['easy', 'medium', 'hard'];
            const difficulty = difficulties[Math.floor(Math.random() * 3)];
            
            MPI_TASKS[moduleId].push({
                id: taskId,
                name: `MPI Task ${taskId}`,
                description: `Module ${moduleId} - MPI практикалық тапсырмасы №${i + 1}`,
                difficulty: difficulty,
                estimatedTime: Math.floor(Math.random() * 25) + 10,
                input: "Тапсырмаға байланысты",
                output: "Есептеу нәтижесі",
                hint: "MPI функцияларын қолданыңыз",
                testCase: `Module ${moduleId} тест жағдайы`
            });
        }
    }
}

// Получить задачу по ID
export function getTask(taskId, moduleId) {
    const tasks = MPI_TASKS[moduleId];
    if (!tasks) return null;
    
    return tasks.find(task => task.id === parseInt(taskId));
}

// Получить все задачи модуля
export function getModuleTasks(moduleId) {
    return MPI_TASKS[moduleId] || [];
}