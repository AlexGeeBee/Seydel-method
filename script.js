class GaussSeidelSolver {
    constructor() {
        this.sizeSelect = document.getElementById('size');
        this.matrixInput = document.getElementById('matrixInput');
        this.toleranceInput = document.getElementById('tolerance');
        this.maxIterationsInput = document.getElementById('maxIterations');
        this.solveBtn = document.getElementById('solveBtn');
        this.clearBtn = document.getElementById('clearBtn');
        this.exampleBtn = document.getElementById('exampleBtn');
        this.resultsDiv = document.getElementById('results');
        
        this.init();
    }

    init() {
        this.generateMatrixInput(3);
        this.setupEventListeners();
    }

    setupEventListeners() {
        this.sizeSelect.addEventListener('change', () => {
            this.generateMatrixInput(parseInt(this.sizeSelect.value));
        });

        this.solveBtn.addEventListener('click', () => {
            this.solveSystem();
        });

        this.clearBtn.addEventListener('click', () => {
            this.clearInputs();
        });

        this.exampleBtn.addEventListener('click', () => {
            this.loadExample();
        });
    }

    generateMatrixInput(size) {
        this.matrixInput.innerHTML = '';
        
        const variables = ['x', 'y', 'z', 'w', 'v'];
        
        for (let i = 0; i < size; i++) {
            const equationDiv = document.createElement('div');
            equationDiv.className = 'equation';
            
            let equationHTML = '';
            
            for (let j = 0; j < size; j++) {
                const sign = j === 0 ? '' : '+';
                const value = i === j ? '10' : '1';
                equationHTML += `
                    ${sign}
                    <input type="number" class="coefficient-input" id="a${i}${j}" value="${value}" step="0.1">
                    <span class="variable">${variables[j]}</span>
                `;
            }
            
            equationHTML += `
                <span class="equals">=</span>
                <input type="number" class="coefficient-input" id="b${i}" value="${i * 5 + 1}" step="0.1">
            `;
            
            equationDiv.innerHTML = equationHTML;
            this.matrixInput.appendChild(equationDiv);
        }
    }

    clearInputs() {
        const inputs = this.matrixInput.querySelectorAll('input');
        inputs.forEach(input => {
            if (input.id.startsWith('a')) {
                const [_, i, j] = input.id.match(/a(\d)(\d)/);
                input.value = i === j ? '10' : '1';
            } else {
                const i = input.id.charAt(1);
                input.value = i * 5 + 1;
            }
        });
        
        this.resultsDiv.innerHTML = '<p class="placeholder">Введите систему уравнений и нажмите "Решить систему"</p>';
    }

    loadExample() {
        const size = 3;
        this.sizeSelect.value = size;
        this.generateMatrixInput(size);
        
        // Пример системы с диагональным преобладанием
        const exampleA = [
            [10, -1, 2],
            [-1, 11, -1],
            [2, -1, 10]
        ];
        const exampleB = [6, 25, -11];
        
        for (let i = 0; i < size; i++) {
            for (let j = 0; j < size; j++) {
                document.getElementById(`a${i}${j}`).value = exampleA[i][j];
            }
            document.getElementById(`b${i}`).value = exampleB[i];
        }
        
        this.toleranceInput.value = '0.0001';
    }

    getInputMatrix() {
        const size = parseInt(this.sizeSelect.value);
        const A = [];
        const b = [];
        
        for (let i = 0; i < size; i++) {
            A[i] = [];
            for (let j = 0; j < size; j++) {
                const value = parseFloat(document.getElementById(`a${i}${j}`).value) || 0;
                A[i][j] = value;
            }
            b[i] = parseFloat(document.getElementById(`b${i}`).value) || 0;
        }
        
        return { A, b };
    }

    solveSystem() {
        const { A, b } = this.getInputMatrix();
        const tolerance = parseFloat(this.toleranceInput.value);
        const maxIterations = parseInt(this.maxIterationsInput.value);
        
        const size = A.length;
        let x = new Array(size).fill(0);
        const iterationSteps = [];
        
        // Проверка диагонального преобладания
        const convergenceInfo = this.checkConvergence(A);
        
        let iterations = 0;
        let converged = false;
        
        for (iterations = 0; iterations < maxIterations; iterations++) {
            const x_new = new Array(size);
            let maxDiff = 0;
            
            // Сохраняем значения текущей итерации
            const currentStep = {
                iteration: iterations + 1,
                values: []
            };
            
            for (let i = 0; i < size; i++) {
                let sum1 = 0;
                let sum2 = 0;
                
                // Сумма для уже обновленных переменных на этой итерации
                for (let j = 0; j < i; j++) {
                    sum1 += A[i][j] * x_new[j];
                }
                
                // Сумма для еще не обновленных переменных
                for (let j = i + 1; j < size; j++) {
                    sum2 += A[i][j] * x[j];
                }
                
                x_new[i] = (b[i] - sum1 - sum2) / A[i][i];
                currentStep.values.push(x_new[i]);
                
                // Вычисление максимального изменения
                if (iterations > 0) {
                    const diff = Math.abs(x_new[i] - x[i]);
                    if (diff > maxDiff) {
                        maxDiff = diff;
                    }
                }
            }
            
            iterationSteps.push(currentStep);
            x = x_new;
            
            // Проверка условия сходимости
            if (maxDiff < tolerance && iterations > 0) {
                converged = true;
                break;
            }
        }
        
        this.displayResults(A, b, x, iterations, converged, iterationSteps, convergenceInfo);
    }

    checkConvergence(A) {
        const size = A.length;
        let hasDiagonalDominance = true;
        let isSymmetric = true;
        let diagonalElementsPositive = true;
        
        // Проверка диагонального преобладания
        for (let i = 0; i < size; i++) {
            let sum = 0;
            for (let j = 0; j < size; j++) {
                if (i !== j) {
                    sum += Math.abs(A[i][j]);
                }
            }
            if (Math.abs(A[i][i]) <= sum) {
                hasDiagonalDominance = false;
            }
            if (A[i][i] <= 0) {
                diagonalElementsPositive = false;
            }
        }
        
        // Проверка симметричности
        for (let i = 0; i < size; i++) {
            for (let j = i + 1; j < size; j++) {
                if (A[i][j] !== A[j][i]) {
                    isSymmetric = false;
                    break;
                }
            }
            if (!isSymmetric) break;
        }
        
        return {
            hasDiagonalDominance,
            isSymmetric,
            diagonalElementsPositive,
            willConverge: hasDiagonalDominance || (isSymmetric && diagonalElementsPositive)
        };
    }

    displayResults(A, b, solution, iterations, converged, iterationSteps, convergenceInfo) {
        const size = solution.length;
        const variables = ['x', 'y', 'z', 'w', 'v'];
        
        let html = '';
        
        // Информация о сходимости
        html += '<div class="convergence-info">';
        html += '<h3>Информация о сходимости:</h3>';
        if (convergenceInfo.hasDiagonalDominance) {
            html += '<p>✓ Матрица имеет диагональное преобладание</p>';
        } else {
            html += '<p>✗ Матрица не имеет диагонального преобладания</p>';
        }
        
        if (convergenceInfo.isSymmetric && convergenceInfo.diagonalElementsPositive) {
            html += '<p>✓ Матрица симметрична и положительно определена</p>';
        }
        
        if (!convergenceInfo.willConverge) {
            html += '<p class="warning">⚠ Сходимость метода не гарантирована</p>';
        }
        html += '</div>';
        
        // Результат решения
        if (!converged) {
            html += '<div class="error">';
            html += `<h3>Сходимость не достигнута</h3>`;
            html += `<p>За ${iterations} итераций не достигнута заданная точность.</p>`;
            html += `<p>Попробуйте:</p>`;
            html += `<ul>`;
            html += `<li>Увеличить максимальное количество итераций</li>`;
            html += `<li>Увеличить точность (ε)</li>`;
            html += `<li>Проверить коэффициенты матрицы</li>`;
            html += `</ul>`;
            html += '</div>';
        } else {
            html += '<div class="success">';
            html += `<h3>Решение найдено!</h3>`;
            html += `<p>Метод сошелся за ${iterations} итераций</p>`;
            html += '</div>';
        }
        
        // Решение системы
        html += '<div class="solution">';
        html += '<h3>Решение системы:</h3>';
        
        for (let i = 0; i < size; i++) {
            html += `
                <div class="solution-item">
                    <span class="variable-name">${variables[i]} =</span>
                    <span class="variable-value">${solution[i].toFixed(8)}</span>
                </div>
            `;
        }
        html += '</div>';
        
        // Информация об итерациях
        html += '<div class="iterations-info">';
        html += '<h3>Информация об итерациях:</h3>';
        html += `<p><strong>Количество итераций:</strong> ${iterations}</p>`;
        html += `<p><strong>Заданная точность (ε):</strong> ${this.toleranceInput.value}</p>`;
        html += '</div>';
        
        // Невязки
        const residuals = this.calculateResiduals(A, b, solution);
        const maxResidual = Math.max(...residuals.map(r => Math.abs(r)));
        
        html += '<div class="residual-info">';
        html += '<h3>Проверка решения:</h3>';
        html += `<p><strong>Максимальная невязка:</strong> ${maxResidual.toExponential(6)}</p>`;
        if (maxResidual < tolerance) {
            html += '<p>✓ Решение удовлетворяет заданной точности</p>';
        } else {
            html += '<p>⚠ Точность решения ниже заданной</p>';
        }
        html += '</div>';
        
        // Последние итерации (первые 3 и последние 3)
        if (iterationSteps.length > 0) {
            html += '<div class="iteration-steps">';
            html += '<h3>Ход итераций:</h3>';
            
            const showSteps = [];
            const totalSteps = iterationSteps.length;
            
            // Показываем первые 3 итерации
            for (let i = 0; i < Math.min(3, totalSteps); i++) {
                showSteps.push(iterationSteps[i]);
            }
            
            // Показываем последние 3 итерации
            if (totalSteps > 6) {
                showSteps.push({ iteration: '...', values: ['...'] });
                for (let i = Math.max(3, totalSteps - 3); i < totalSteps; i++) {
                    showSteps.push(iterationSteps[i]);
                }
            } else if (totalSteps > 3) {
                for (let i = 3; i < totalSteps; i++) {
                    showSteps.push(iterationSteps[i]);
                }
            }
            
            showSteps.forEach(step => {
                if (step.iteration === '...') {
                    html += `<div class="iteration-step">...</div>`;
                } else {
                    html += `<div class="iteration-step">`;
                    html += `<div class="step-number">Итерация ${step.iteration}:</div>`;
                    html += `<div>`;
                    step.values.forEach((value, idx) => {
                        html += `<span class="variable">${variables[idx]} = ${value.toFixed(6)}</span> `;
                    });
                    html += `</div>`;
                    html += `</div>`;
                }
            });
            
            html += '</div>';
        }
        
        this.resultsDiv.innerHTML = html;
    }

    calculateResiduals(A, b, x) {
        const size = A.length;
        const residuals = [];
        
        for (let i = 0; i < size; i++) {
            let sum = 0;
            for (let j = 0; j < size; j++) {
                sum += A[i][j] * x[j];
            }
            residuals.push(b[i] - sum);
        }
        
        return residuals;
    }
}

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    new GaussSeidelSolver();
});