// MPI компилятор классы
export class MPICompiler {
    constructor() {
        this.examples = {
            c: `#include "mpi.h"
#include <stdio.h>

int main(int argc, char *argv[]) {
    int rank, size;
    
    MPI_Init(&argc, &argv);
    MPI_Comm_rank(MPI_COMM_WORLD, &rank);
    MPI_Comm_size(MPI_COMM_WORLD, &size);
    
    printf("Process %d of %d\\n", rank, size);
    
    if (rank == 0) {
        printf("\\n=== MPI Program Example ===\\n");
        printf("Total processes: %d\\n", size);
    }
    
    MPI_Finalize();
    return 0;
}`,
            cpp: `#include <mpi.h>
#include <iostream>

int main(int argc, char** argv) {
    MPI_Init(&argc, &argv);
    
    int world_rank, world_size;
    MPI_Comm_rank(MPI_COMM_WORLD, &world_rank);
    MPI_Comm_size(MPI_COMM_WORLD, &world_size);
    
    std::cout << "Process " << world_rank << " of " << world_size << std::endl;
    
    if (world_rank == 0) {
        std::cout << "\\n=== MPI C++ Program ===" << std::endl;
        std::cout << "Using " << world_size << " processes" << std::endl;
    }
    
    MPI_Finalize();
    return 0;
}`,
            python: `from mpi4py import MPI
import sys

def main():
    comm = MPI.COMM_WORLD
    rank = comm.Get_rank()
    size = comm.Get_size()
    
    print(f"Process {rank} of {size}")
    
    if rank == 0:
        print("\\n=== MPI Python Program ===")
        print(f"Total processes: {size}")
    
if __name__ == "__main__":
    main()`,
            java: `import mpi.*;
import java.util.Arrays;

public class MPITest {
    public static void main(String args[]) throws Exception {
        MPI.Init(args);
        
        int rank = MPI.COMM_WORLD.Rank();
        int size = MPI.COMM_WORLD.Size();
        
        System.out.println("Process " + rank + " of " + size);
        
        if (rank == 0) {
            System.out.println("\\n=== MPI Java Program ===");
            System.out.println("Total processes: " + size);
        }
        
        MPI.Finalize();
    }
}`
        };
    }

    // Проверка синтаксиса MPI кода
    checkSyntax(code, language) {
        const errors = [];
        const warnings = [];
        
        // Базовые проверки для всех языков
        if (!code) {
            errors.push("Код бос");
            return { isValid: false, errors, warnings };
        }
        
        // Проверка MPI инициализации
        const mpiInitPatterns = {
            c: /MPI_Init\s*\(/,
            cpp: /MPI_Init\s*\(/,
            python: /MPI\.Init\(|MPI_Init\(/,
            java: /MPI\.Init\(/
        };
        
        if (!mpiInitPatterns[language]?.test(code)) {
            errors.push(`MPI инициализациясы табылмады (${language} үшін)`);
        }
        
        // Проверка MPI финализации
        const mpiFinalizePatterns = {
            c: /MPI_Finalize\s*\(/,
            cpp: /MPI_Finalize\s*\(/,
            python: /MPI\.Finalize\(|MPI_Finalize\(/,
            java: /MPI\.Finalize\(/
        };
        
        if (!mpiFinalizePatterns[language]?.test(code)) {
            errors.push(`MPI финализациясы табылмады (${language} үшін)`);
        }
        
        // Язык-специфичные проверки
        switch(language) {
            case 'c':
            case 'cpp':
                if (!code.includes('#include') && !code.includes('mpi.h')) {
                    warnings.push("MPI заголовочный файлы қосылмаған");
                }
                if (code.includes('printf') && !code.includes('#include <stdio.h>')) {
                    warnings.push("stdio.h қосылмаған, printf қолданылған");
                }
                break;
                
            case 'python':
                if (!code.includes('from mpi4py import MPI') && !code.includes('import mpi4py')) {
                    errors.push("mpi4py модулі импортталмаған");
                }
                break;
                
            case 'java':
                if (!code.includes('import mpi.')) {
                    warnings.push("MPI импорты табылмады");
                }
                break;
        }
        
        // Проверка на опасные операции
        const dangerousPatterns = [
            /system\s*\(/i,
            /exec\s*\(/i,
            /fork\s*\(/i,
            /popen\s*\(/i
        ];
        
        dangerousPatterns.forEach(pattern => {
            if (pattern.test(code)) {
                warnings.push("Қауіпті операция табылды");
            }
        });
        
        return {
            isValid: errors.length === 0,
            errors,
            warnings,
            score: Math.max(0, 100 - errors.length * 20 - warnings.length * 5)
        };
    }
    
    // Симуляция выполнения MPI программы
    simulateExecution(code, language, processes) {
        const processCount = parseInt(processes) || 4;
        let output = `=== MPI Program Simulation ===\n`;
        output += `Language: ${language.toUpperCase()}\n`;
        output += `Processes: ${processCount}\n`;
        output += `Timestamp: ${new Date().toLocaleTimeString()}\n\n`;
        
        output += `Initializing MPI...\n`;
        output += `MPI_Init successful\n\n`;
        
        // Анализируем код для симуляции
        const hasPrint = code.includes('printf') || code.includes('cout') || code.includes('print') || code.includes('System.out');
        const hasSend = code.includes('MPI_Send') || code.includes('send');
        const hasRecv = code.includes('MPI_Recv') || code.includes('recv');
        const hasBcast = code.includes('MPI_Bcast') || code.includes('Bcast');
        const hasReduce = code.includes('MPI_Reduce') || code.includes('Reduce');
        const hasScatter = code.includes('MPI_Scatter') || code.includes('Scatter');
        const hasGather = code.includes('MPI_Gather') || code.includes('Gather');
        
        // Симулируем вывод от каждого процесса
        for (let i = 0; i < processCount; i++) {
            output += `[Process ${i}]: MPI_Comm_rank = ${i}\n`;
            output += `[Process ${i}]: MPI_Comm_size = ${processCount}\n`;
            
            if (hasPrint) {
                output += `[Process ${i}]: Output: Process ${i} of ${processCount}\n`;
            }
            
            if (hasBcast && i === 0) {
                output += `[Process ${i}]: MPI_Bcast sending data to all processes\n`;
            }
            
            if (hasSend && i === 0) {
                for (let j = 1; j < processCount; j++) {
                    output += `[Process ${i}] -> [Process ${j}]: MPI_Send completed\n`;
                }
            }
            
            if (hasRecv && i > 0) {
                output += `[Process ${i}] <- [Process 0]: MPI_Recv received data\n`;
            }
            
            if (hasReduce) {
                const localValue = i + 1;
                output += `[Process ${i}]: Local value = ${localValue}\n`;
                
                if (i === 0) {
                    let sum = 0;
                    for (let j = 0; j < processCount; j++) {
                        sum += j + 1;
                    }
                    output += `[Process ${i}]: MPI_Reduce result = ${sum}\n`;
                }
            }
            
            if (hasScatter && i === 0) {
                output += `[Process ${i}]: MPI_Scatter distributing array to ${processCount} processes\n`;
            }
            
            if (hasGather && i === 0) {
                output += `[Process ${i}]: MPI_Gather collecting data from all processes\n`;
            }
            
            output += `[Process ${i}]: Computation completed\n`;
            output += `[Process ${i}]: Memory used: ${(Math.random() * 50 + 10).toFixed(1)} MB\n\n`;
        }
        
        output += `MPI_Finalize successful\n`;
        output += `Total execution time: ${(Math.random() * 0.5 + 0.1).toFixed(3)} seconds\n`;
        output += `Program completed successfully\n`;
        
        return output;
    }
    
    // Форматирование кода
    formatCode(code, language) {
        // Простое форматирование - удаление лишних пробелов
        let formatted = code
            .replace(/\t/g, '    ')
            .replace(/^\s+$/gm, '')
            .replace(/\n\s*\n\s*\n/g, '\n\n');
        
        // Язык-специфичное форматирование
        switch(language) {
            case 'c':
            case 'cpp':
                // Выравнивание фигурных скобок
                formatted = formatted.replace(/\{\s*/g, ' {\n');
                formatted = formatted.replace(/}\s*/g, '}\n');
                break;
                
            case 'python':
                // Проверка отступов
                const lines = formatted.split('\n');
                let indentLevel = 0;
                const formattedLines = lines.map(line => {
                    const trimmed = line.trim();
                    if (trimmed.endsWith(':')) {
                        const result = ' '.repeat(indentLevel * 4) + trimmed;
                        indentLevel++;
                        return result;
                    } else if (trimmed === '' && indentLevel > 0) {
                        indentLevel--;
                        return '';
                    } else {
                        return ' '.repeat(indentLevel * 4) + trimmed;
                    }
                });
                formatted = formattedLines.join('\n');
                break;
        }
        
        return formatted;
    }
    
    // Получение примера кода
    getExample(language) {
        return this.examples[language] || this.examples.c;
    }
    
    // Генерация кода для задачи
    generateTaskCode(taskId, moduleId, language = 'c') {
        const baseCode = this.getExample(language);
        
        // Добавляем комментарий с информацией о задаче
        const taskInfo = `\n/*\n * Task ${taskId}, Module ${moduleId}\n * Generated code template\n */\n\n`;
        
        return taskInfo + baseCode;
    }
}