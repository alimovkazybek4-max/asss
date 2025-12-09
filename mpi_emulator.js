// MPI эмулятор для красивой демонстрации результатов
export class MPIEmulator {
    constructor(size = 4) {
        this.size = size;
        this.rank_data = {};
        this.results = {};
        this.colors = [
            '#3b82f6', '#10b981', '#8b5cf6', '#f59e0b', 
            '#ef4444', '#ec4899', '#06b6d4', '#84cc16'
        ];
    }

    setData(rank, data) {
        this.rank_data[rank] = data;
    }

    // MPIBegin48: Reduce с SUM
    reduceSum(root = 0) {
        const all_data = [];
        for (let i = 0; i < this.size; i++) {
            if (this.rank_data[i]) {
                all_data.push(this.rank_data[i]);
            }
        }
        
        let result;
        if (Array.isArray(all_data[0])) {
            // Для массивов
            result = all_data[0].slice();
            for (let i = 1; i < all_data.length; i++) {
                for (let j = 0; j < all_data[i].length; j++) {
                    result[j] += all_data[i][j];
                }
            }
        } else {
            // Для чисел
            result = all_data.reduce((sum, val) => sum + val, 0);
        }
        
        this.results['reduce_sum'] = {
            title: "Reduce с операцией SUM",
            description: "Барлық процесстерден сандарды қосып, нәтижені 0-ші процеске жіберу",
            processData: this.formatProcessData(),
            result: result,
            visualData: this.createVisualData(all_data, result, 'sum')
        };
        
        return result;
    }

    // MPIBegin51: Allreduce с PROD
    allreduceProd() {
        const all_data = [];
        for (let i = 0; i < this.size; i++) {
            if (this.rank_data[i]) {
                all_data.push(this.rank_data[i]);
            }
        }
        
        let result;
        if (Array.isArray(all_data[0])) {
            result = all_data[0].slice();
            for (let i = 1; i < all_data.length; i++) {
                for (let j = 0; j < all_data[i].length; j++) {
                    result[j] *= all_data[i][j];
                }
            }
        } else {
            result = all_data.reduce((prod, val) => prod * val, 1);
        }
        
        this.results['allreduce_prod'] = {
            title: "Allreduce с операцией PROD",
            description: "Барлық процесстердегі сандарды көбейтіп, нәтижені барлығына жіберу",
            processData: this.formatProcessData(),
            result: result,
            visualData: this.createVisualData(all_data, result, 'prod')
        };
        
        return result;
    }

    // MPIBegin53: Reduce_scatter с SUM
    reduceScatterSum() {
        const all_data = [];
        for (let i = 0; i < this.size; i++) {
            if (this.rank_data[i]) {
                all_data.push(this.rank_data[i]);
            }
        }
        
        let summed;
        if (Array.isArray(all_data[0])) {
            summed = all_data[0].slice();
            for (let i = 1; i < all_data.length; i++) {
                for (let j = 0; j < all_data[i].length; j++) {
                    summed[j] += all_data[i][j];
                }
            }
        } else {
            summed = all_data.reduce((sum, val) => sum + val, 0);
        }
        
        // Распределяем по одному элементу на процесс
        let scattered;
        if (Array.isArray(summed)) {
            scattered = summed.slice(0, this.size);
        } else {
            scattered = Array(this.size).fill(summed / this.size);
        }
        
        this.results['reduce_scatter_sum'] = {
            title: "Reduce_scatter с операцией SUM",
            description: "Барлық процесстерден сандарды қосып, нәтижені әр процеске бөліп жіберу",
            processData: this.formatProcessData(),
            result: scattered,
            visualData: this.createScatterVisualData(all_data, scattered)
        };
        
        return scattered;
    }

    // MPIBegin57: Scan с MAX
    scanMax() {
        const all_data = [];
        for (let i = 0; i < this.size; i++) {
            if (this.rank_data[i]) {
                all_data.push(this.rank_data[i]);
            }
        }
        
        let results = [];
        let currentMax;
        
        if (Array.isArray(all_data[0])) {
            currentMax = all_data[0].slice();
            results.push(currentMax.slice());
            
            for (let i = 1; i < all_data.length; i++) {
                for (let j = 0; j < all_data[i].length; j++) {
                    currentMax[j] = Math.max(currentMax[j], all_data[i][j]);
                }
                results.push(currentMax.slice());
            }
        } else {
            currentMax = all_data[0];
            results.push(currentMax);
            
            for (let i = 1; i < all_data.length; i++) {
                currentMax = Math.max(currentMax, all_data[i]);
                results.push(currentMax);
            }
        }
        
        this.results['scan_max'] = {
            title: "Scan с операцией MAX",
            description: "Әр процеске дейінгі барлық процесстердің максимумын табу",
            processData: this.formatProcessData(),
            result: results,
            visualData: this.createScanVisualData(all_data, results)
        };
        
        return results;
    }

    // MPIBegin60: Scatter с пользовательским типом
    scatterCustomType() {
        if (this.rank_data[0]) {
            const main_data = this.rank_data[0];
            const scattered = {};
            
            for (let i = 1; i < this.size; i++) {
                scattered[i] = i - 1 < main_data.length ? main_data[i - 1] : null;
            }
            
            this.results['scatter_custom'] = {
                title: "Scatter с пользовательским типом",
                description: "Пайдаланушы типі арқылы үштіктерді тарату",
                processData: this.formatProcessData(),
                result: scattered,
                visualData: this.createScatterVisualData([main_data], scattered)
            };
            
            return scattered;
        }
        return null;
    }

    // MPIBegin64: Allgather со смешанным типом
    allgatherMixedType() {
        const all_data = [];
        for (let i = 0; i < this.size; i++) {
            if (this.rank_data[i]) {
                all_data.push(this.rank_data[i]);
            }
        }
        
        this.results['allgather_mixed'] = {
            title: "Allgather со смешанным типом",
            description: "Әртүрлі типтегі деректерді барлық процесстерге жинақтау",
            processData: this.formatProcessData(),
            result: all_data,
            visualData: this.createAllgatherVisualData(all_data)
        };
        
        return all_data;
    }

    // Вспомогательные методы для визуализации
    formatProcessData() {
        const data = [];
        for (let i = 0; i < this.size; i++) {
            data.push({
                rank: i,
                data: this.rank_data[i] || 'Нет данных',
                color: this.colors[i % this.colors.length]
            });
        }
        return data;
    }

    createVisualData(all_data, result, operation) {
        const visualData = {
            nodes: [],
            links: [],
            operation: operation
        };

        // Создаем узлы для каждого процесса
        for (let i = 0; i < this.size; i++) {
            visualData.nodes.push({
                id: i,
                label: `P${i}`,
                data: all_data[i],
                color: this.colors[i % this.colors.length]
            });
        }

        // Создаем узел для результата
        visualData.nodes.push({
            id: this.size,
            label: operation === 'sum' ? 'Сумма' : 'Произведение',
            data: result,
            color: '#10b981',
            isResult: true
        });

        // Создаем связи
        for (let i = 0; i < this.size; i++) {
            visualData.links.push({
                source: i,
                target: this.size,
                value: operation === 'sum' ? 'суммирование' : 'умножение'
            });
        }

        return visualData;
    }

    createScatterVisualData(all_data, scattered) {
        const visualData = {
            nodes: [],
            links: [],
            operation: 'scatter'
        };

        // Главный процесс
        visualData.nodes.push({
            id: 0,
            label: 'P0',
            data: all_data[0],
            color: this.colors[0],
            isMain: true
        });

        // Подчиненные процессы
        for (let i = 1; i < this.size; i++) {
            visualData.nodes.push({
                id: i,
                label: `P${i}`,
                data: scattered[i],
                color: this.colors[i % this.colors.length]
            });

            visualData.links.push({
                source: 0,
                target: i,
                value: 'распределение'
            });
        }

        return visualData;
    }

    createScanVisualData(all_data, results) {
        const visualData = {
            nodes: [],
            links: [],
            operation: 'scan'
        };

        for (let i = 0; i < this.size; i++) {
            visualData.nodes.push({
                id: i,
                label: `P${i}`,
                data: all_data[i],
                result: results[i],
                color: this.colors[i % this.colors.length],
                cumulative: i > 0
            });

            if (i > 0) {
                visualData.links.push({
                    source: i - 1,
                    target: i,
                    value: 'scan →'
                });
            }
        }

        return visualData;
    }

    createAllgatherVisualData(all_data) {
        const visualData = {
            nodes: [],
            links: [],
            operation: 'allgather'
        };

        for (let i = 0; i < this.size; i++) {
            visualData.nodes.push({
                id: i,
                label: `P${i}`,
                data: all_data[i],
                color: this.colors[i % this.colors.length]
            });
        }

        // Создаем полносвязную сеть
        for (let i = 0; i < this.size; i++) {
            for (let j = 0; j < this.size; j++) {
                if (i !== j) {
                    visualData.links.push({
                        source: i,
                        target: j,
                        value: 'обмен'
                    });
                }
            }
        }

        return visualData;
    }

    // Генерация красивых данных для демонстрации
    generateDemoData(taskId) {
        const K = 4; // Константа из задач
        
        switch(taskId) {
            case 51: // MPIBegin48
                for (let rank = 0; rank < this.size; rank++) {
                    const data = Array.from({length: K + 5}, () => 
                        Math.floor(Math.random() * 9) + 1 // 1-9
                    );
                    this.setData(rank, data);
                }
                break;
                
            case 52: // MPIBegin51
                for (let rank = 0; rank < this.size; rank++) {
                    const data = Array.from({length: K + 5}, () => 
                        (Math.random() * 2 + 1).toFixed(2) // 1.00-3.00
                    ).map(Number);
                    this.setData(rank, data);
                }
                break;
                
            case 53: // MPIBegin53
                for (let rank = 0; rank < this.size; rank++) {
                    const data = Array.from({length: K}, () => 
                        Math.floor(Math.random() * 4) + 1 // 1-4
                    );
                    this.setData(rank, data);
                }
                break;
                
            case 54: // MPIBegin57
                for (let rank = 0; rank < this.size; rank++) {
                    const data = Array.from({length: K + 5}, () => 
                        Math.floor(Math.random() * 90) + 10 // 10-99
                    );
                    this.setData(rank, data);
                }
                break;
                
            case 55: // MPIBegin60
                const mainData = [
                    [1, 2.5, 3],
                    [4, 5.5, 6], 
                    [7, 8.5, 9]
                ];
                this.setData(0, mainData);
                for (let rank = 1; rank < this.size; rank++) {
                    this.setData(rank, null);
                }
                break;
                
            case 57: // MPIBegin64
                for (let rank = 0; rank < this.size; rank++) {
                    this.setData(rank, [rank, (rank * 1.5).toFixed(1), rank * 2]);
                }
                break;
        }
    }

    // Получить HTML для отображения результатов
    getResultHTML(taskId) {
        const taskResults = {
            51: () => this.reduceSum(),
            52: () => this.allreduceProd(),
            53: () => this.reduceScatterSum(),
            54: () => this.scanMax(),
            55: () => this.scatterCustomType(),
            57: () => this.allgatherMixedType()
        };

        if (taskResults[taskId]) {
            taskResults[taskId]();
            const result = this.results[Object.keys(this.results)[0]];
            return this.formatResultAsHTML(result);
        }

        return '<p>Демонстрация для этой задачи пока недоступна</p>';
    }

    formatResultAsHTML(result) {
        let html = `
            <div class="demo-result">
                <h3>${result.title}</h3>
                <p class="demo-description">${result.description}</p>
                
                <div class="process-grid">
        `;

        // Показываем данные каждого процесса
        result.processData.forEach(proc => {
            html += `
                <div class="process-card" style="border-color: ${proc.color}">
                    <div class="process-header" style="background: ${proc.color}20">
                        <span class="process-rank" style="color: ${proc.color}">Процесс ${proc.rank}</span>
                    </div>
                    <div class="process-data">
                        <pre>${JSON.stringify(proc.data, null, 2)}</pre>
                    </div>
                </div>
            `;
        });

        html += `
                </div>
                
                <div class="result-section">
                    <h4><i class="fas fa-chart-line"></i> Нәтиже:</h4>
                    <div class="result-box">
                        <pre>${JSON.stringify(result.result, null, 2)}</pre>
                    </div>
                </div>
        `;

        // Добавляем визуализацию если есть
        if (result.visualData) {
            html += `
                <div class="visualization-section">
                    <h4><i class="fas fa-project-diagram"></i> Визуализация:</h4>
                    <div class="visualization">
                        ${this.generateVisualizationHTML(result.visualData)}
                    </div>
                </div>
            `;
        }

        html += '</div>';
        return html;
    }

    generateVisualizationHTML(visualData) {
        let html = '<div class="visual-graph">';
        
        // Показываем узлы
        html += '<div class="graph-nodes">';
        visualData.nodes.forEach(node => {
            const isResult = node.isResult || node.isMain;
            html += `
                <div class="graph-node ${isResult ? 'graph-node-result' : ''}" 
                     style="border-color: ${node.color}; background: ${node.color}15">
                    <div class="node-label">${node.label}</div>
                    <div class="node-data">
                        ${Array.isArray(node.data) ? 
                          `[${node.data.slice(0, 3).join(', ')}${node.data.length > 3 ? '...' : ''}]` : 
                          node.data}
                    </div>
                    ${node.result ? `<div class="node-result">→ ${node.result}</div>` : ''}
                </div>
            `;
        });
        html += '</div>';

        // Показываем связи
        if (visualData.links.length > 0) {
            html += '<div class="graph-links">';
            visualData.links.forEach(link => {
                html += `
                    <div class="graph-link">
                        <div class="link-line"></div>
                        <div class="link-label">${link.value}</div>
                    </div>
                `;
            });
            html += '</div>';
        }

        html += '</div>';
        return html;
    }
}

// FakeMPI эмулятор для задач 7-29
export class FakeMPI {
    constructor(size) {
        this.size = size;
        this.mailbox = Array.from({length: size}, () => []);
        this.buffer = null;
        this.bufferSize = 0;
        this.messageId = 0;
    }

    send(data, dest, tag = 0, source = null) {
        if (source === null) throw new Error("Source must be specified");
        this.mailbox[dest].push({
            id: ++this.messageId,
            source,
            tag,
            data,
            timestamp: Date.now()
        });
        return this.messageId;
    }

    recv(source = null, tag = null, anySource = false, anyTag = false) {
        const mailbox = this.mailbox[0]; // Для простоты - всегда получаем в процесс 0
        
        if (anySource && anyTag) {
            return mailbox.length > 0 ? mailbox.shift() : null;
        }

        for (let i = 0; i < mailbox.length; i++) {
            const msg = mailbox[i];
            if ((source === null || msg.source === source) && 
                (tag === null || msg.tag === tag)) {
                return mailbox.splice(i, 1)[0];
            }
        }
        return null;
    }

    bsend(data, dest, tag = 0, source = null) {
        if (source === null) throw new Error("Source must be specified");
        if (!this.buffer) {
            throw new Error("Buffer not attached");
        }
        return this.send(data, dest, tag, source);
    }

    bufferAttach(buffer, size) {
        this.buffer = buffer;
        this.bufferSize = size;
    }

    getCount(datatype = 'int') {
        const mailbox = this.mailbox[0];
        if (mailbox.length === 0) return 0;
        const lastMsg = mailbox[mailbox.length - 1];
        return Array.isArray(lastMsg.data) ? lastMsg.data.length : 1;
    }

    sendrecv(sendData, dest, sendtag = 0, recvsource = null, recvtag = null, source = null) {
        const sendId = this.send(sendData, dest, sendtag, source);
        return this.recv(recvsource, recvtag);
    }

    sendrecvReplace(data, dest, sendtag = 0, recvsource = null, recvtag = null, source = null) {
        const sendId = this.send(data, dest, sendtag, source);
        const result = this.recv(recvsource, recvtag);
        return result;
    }

    probe(source = null, tag = null) {
        const mailbox = this.mailbox[0];
        for (const msg of mailbox) {
            if ((source === null || msg.source === source) && 
                (tag === null || msg.tag === tag)) {
                return {
                    found: true,
                    source: msg.source,
                    tag: msg.tag,
                    count: Array.isArray(msg.data) ? msg.data.length : 1
                };
            }
        }
        return { found: false, source: null, tag: null, count: 0 };
    }

    // Генерация красивых демонстрационных данных
    static generateBeautifulData(taskId, size = 4) {
        const K = size;
        const data = {
            task7: () => {
                // Гармоничные числа
                const base = [15, 25, 35, 45];
                return Array.from({length: K-1}, (_, i) => base[i] + Math.floor(Math.random() * 5));
            },
            task12: () => {
                // Красивые дробные числа
                return Array.from({length: K-1}, (_, i) => 
                    parseFloat((1.5 + i * 0.8 + Math.random() * 0.3).toFixed(2))
                );
            },
            task14: () => {
                // Одно ненулевое число среди нулей
                const numbers = Array(K-1).fill(0);
                const nonzeroIndex = Math.floor(Math.random() * (K-1));
                numbers[nonzeroIndex] = Math.floor(Math.random() * 50) + 50; // 50-99
                return {numbers, nonzeroIndex: nonzeroIndex + 1};
            },
            task20: () => {
                // Пары чисел для циклического обмена
                return Array.from({length: K}, (_, i) => [
                    i * 10 + 1 + Math.floor(Math.random() * 3),
                    i * 10 + 5 + Math.floor(Math.random() * 3)
                ]);
            },
            task21: () => {
                // Направленная пересылка
                const Ns = Array.from({length: K}, (_, i) => i);
                // Перемешиваем, но делаем красиво
                for (let i = K-1; i > 0; i--) {
                    const j = Math.floor(Math.random() * (i + 1));
                    [Ns[i], Ns[j]] = [Ns[j], Ns[i]];
                }
                
                return Array.from({length: K}, (_, i) => ({
                    A: parseFloat((5.5 + i * 1.5 + Math.random() * 0.5).toFixed(2)),
                    N: Ns[i]
                }));
            },
            task24: () => {
                // Обмен наборами между парами
                return Array.from({length: K}, (_, i) => {
                    const count = 2 + (i % 3); // 2-4 элемента
                    return Array.from({length: count}, () => 
                        Math.floor(Math.random() * 8) + 1
                    );
                });
            },
            task27: () => {
                // Пары с тегами
                const pairs = [];
                const allN = Array.from({length: 2*K}, (_, i) => i + 1);
                
                // Красивое распределение
                for (let rank = 1; rank < K; rank++) {
                    const count = 2 + (rank % 2); // 2 или 3 пары на процесс
                    for (let j = 0; j < count; j++) {
                        if (allN.length > 0) {
                            const N = allN.shift();
                            const A = parseFloat((10 + rank * 3 + j * 0.5 + Math.random() * 0.5).toFixed(2));
                            pairs.push({rank, A, N});
                        }
                    }
                }
                return pairs;
            },
            task29: () => {
                // Разные типы данных
                return Array.from({length: K-1}, (_, i) => {
                    const type = i % 2; // 0 - целые, 1 - вещественные
                    const count = 2 + (i % 3); // 2-4 элемента
                    
                    if (type === 0) {
                        return {
                            T: 0,
                            N: count,
                            data: Array.from({length: count}, () => 
                                Math.floor(Math.random() * 8) + 1
                            )
                        };
                    } else {
                        return {
                            T: 1,
                            N: count,
                            data: Array.from({length: count}, () => 
                                parseFloat((1 + Math.random() * 8).toFixed(2))
                            )
                        };
                    }
                });
            }
        };

        return data[`task${taskId}`] ? data[`task${taskId}`]() : null;
    }

    // Запуск демонстрации задачи
    static runTaskDemo(taskId) {
        const K = 4;
        const mpi = new FakeMPI(K);
        const result = {
            title: '',
            description: '',
            steps: [],
            finalResult: null
        };

        switch(taskId) {
            case 7:
                result.title = "Тапсырма 7: Подчиненные процесстерден главный процеске";
                result.description = "Подчиненные процесстерден бүтін сандарды главный процеске жіберу және ранг бойынша реттеу";
                
                const numbers7 = FakeMPI.generateBeautifulData(7, K);
                result.steps.push(`Генерация деректер: ${numbers7.join(', ')}`);
                
                for (let rank = 1; rank < K; rank++) {
                    mpi.send(numbers7[rank-1], 0, 0, rank);
                    result.steps.push(`Процесс ${rank} → Процесс 0: ${numbers7[rank-1]}`);
                }
                
                const received7 = [];
                for (let i = 1; i < K; i++) {
                    const msg = mpi.recv(null, null, true, true);
                    if (msg) {
                        received7.push({source: msg.source, data: msg.data});
                        result.steps.push(`Процесс 0 ← Процесс ${msg.source}: ${msg.data}`);
                    }
                }
                
                received7.sort((a, b) => a.source - b.source);
                result.finalResult = received7.map(r => `P${r.source}: ${r.data}`).join(', ');
                break;
                
            case 12:
                result.title = "Тапсырма 12: Кері ретпен тарату";
                result.description = "Главный процестен нақты сандарды кері ретпен подчиненные процесстерге жіберу";
                
                const numbers12 = FakeMPI.generateBeautifulData(12, K);
                result.steps.push(`Главный процесс деректері: ${numbers12.join(', ')}`);
                
                mpi.bufferAttach(new ArrayBuffer(100), 100);
                
                for (let i = 0; i < K-1; i++) {
                    const rank = K-1-i;
                    mpi.bsend(numbers12[i], rank, 0, 0);
                    result.steps.push(`Процесс 0 → Процесс ${rank}: ${numbers12[i]} (кері рет)`);
                }
                
                for (let rank = 1; rank < K; rank++) {
                    const msg = mpi.recv(0);
                    if (msg) {
                        result.steps.push(`Процесс ${rank} ← Процесс 0: ${msg.data}`);
                    }
                }
                result.finalResult = "Барлық сандар кері ретпен таратылды";
                break;
                
            case 14:
                result.title = "Тапсырма 14: Нөл емес санды іздеу";
                result.description = "Нөл емес санды кез келген процестен ANY_SOURCE арқылы табу";
                
                const data14 = FakeMPI.generateBeautifulData(14, K);
                result.steps.push(`Генерация деректер: ${data14.numbers.join(', ')}`);
                result.steps.push(`Нөл емес сан: P${data14.nonzeroIndex} → ${data14.numbers[data14.nonzeroIndex-1]}`);
                
                for (let rank = 1; rank < K; rank++) {
                    mpi.send(data14.numbers[rank-1], 0, 0, rank);
                    result.steps.push(`Процесс ${rank} → Процесс 0: ${data14.numbers[rank-1]}`);
                }
                
                let found14 = null;
                while (!found14 && mpi.mailbox[0].length > 0) {
                    const msg = mpi.recv(null, null, true, true);
                    if (msg && msg.data !== 0) {
                        found14 = msg;
                        result.steps.push(`ТАБЫЛДЫ! Процесс 0 ← Процесс ${msg.source}: ${msg.data}`);
                    }
                }
                
                result.finalResult = found14 ? 
                    `Нөл емес сан: ${found14.data} (Процесс ${found14.source})` : 
                    "Нөл емес сан табылмады";
                break;
                
            // Остальные задачи можно добавить аналогично
        }

        return result;
    }

    // Форматирование результата в HTML
    static formatDemoHTML(demoResult) {
        let html = `
            <div class="demo-result">
                <h3>${demoResult.title}</h3>
                <p class="demo-description">${demoResult.description}</p>
                
                <div class="demo-steps">
                    <h4><i class="fas fa-list-ol"></i> Орындалу қадамдары:</h4>
                    <div class="steps-timeline">
        `;

        demoResult.steps.forEach((step, index) => {
            html += `
                <div class="step-item">
                    <div class="step-number">${index + 1}</div>
                    <div class="step-content">${step}</div>
                </div>
            `;
        });

        html += `
                    </div>
                </div>
                
                <div class="demo-final">
                    <h4><i class="fas fa-flag-checkered"></i> Соңғы нәтиже:</h4>
                    <div class="final-result-box">
                        ${demoResult.finalResult}
                    </div>
                </div>
            </div>
        `;

        return html;
    }
}