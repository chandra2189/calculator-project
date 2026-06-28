const display = document.getElementById('display');
const historyList = document.getElementById('historyList');
let currentInput = '';
let history = [];

function updateDisplay() {
    display.value = currentInput || '0';
}

function playClick() {
    const sound = document.getElementById('clickSound');
    sound.currentTime = 0;
    sound.play().catch(e => console.log('Audio play failed:', e));
}

function playEquals() {
    const sound = document.getElementById('equalsSound');
    sound.currentTime = 0;
    sound.play().catch(e => console.log('Audio play failed:', e));
}

function playClear() {
    const sound = document.getElementById('clearSound');
    sound.currentTime = 0;
    sound.play().catch(e => console.log('Audio play failed:', e));
}

function appendNumber(number) {
    playClick();
    
    if (number === '.' && currentInput.includes('.')) {
        return;
    }
    
    if (currentInput === '0' && number !== '.') {
        currentInput = number;
    } else {
        currentInput += number;
    }
    
    updateDisplay();
}

function appendOperator(operator) {
    playClick();
    
    const lastChar = currentInput.slice(-1);
    const operators = ['+', '-', '*', '/', '%'];
    
    if (operators.includes(lastChar)) {
        currentInput = currentInput.slice(0, -1) + operator;
    } else if (currentInput !== '') {
        currentInput += operator;
    }
    
    updateDisplay();
}

function calculate() {
    playEquals();
    
    try {
        if (currentInput === '') return;
        
        let expression = currentInput.replace(/%/g, '/100');
        let result = eval(expression);
        
        if (!isFinite(result)) {
            currentInput = 'Error';
        } else {
            let finalResult = parseFloat(result.toFixed(10)).toString();
            saveToHistory(currentInput, finalResult);
            currentInput = finalResult;
        }
    } catch (error) {
        currentInput = 'Error';
    }
    
    updateDisplay();
}

function clearDisplay() {
    playClear();
    currentInput = '';
    updateDisplay();
}

function deleteLast() {
    playClick();
    currentInput = currentInput.slice(0, -1);
    updateDisplay();
}

function saveToHistory(expression, result) {
    history.push({ expression, result });
    
    const historyItem = document.createElement('div');
    historyItem.className = 'history-item';
    historyItem.innerHTML = `
        <div class="history-expression">${expression}</div>
        <div class="history-result">= ${result}</div>
    `;
    
    historyList.prepend(historyItem);
}

function clearHistory() {
    playClear();
    history = [];
    historyList.innerHTML = '';
}

function scientific(operation) {
    playClick();
    
    try {
        let value = parseFloat(currentInput) || 0;
        let result;
        
        switch(operation) {
            case 'sin':
                result = Math.sin(value * Math.PI / 180);
                break;
            case 'cos':
                result = Math.cos(value * Math.PI / 180);
                break;
            case 'tan':
                result = Math.tan(value * Math.PI / 180);
                break;
            case 'sqrt':
                if (value < 0) {
                    currentInput = 'Error';
                    updateDisplay();
                    return;
                }
                result = Math.sqrt(value);
                break;
            case 'log':
                if (value <= 0) {
                    currentInput = 'Error';
                    updateDisplay();
                    return;
                }
                result = Math.log10(value);
                break;
            case 'pow':
                result = Math.pow(value, 2);
                break;
            case 'pi':
                currentInput = Math.PI.toString();
                updateDisplay();
                return;
            case 'e':
                currentInput = Math.E.toString();
                updateDisplay();
                return;
        }
        
        currentInput = parseFloat(result.toFixed(10)).toString();
        updateDisplay();
        
    } catch (error) {
        currentInput = 'Error';
        updateDisplay();
    }
}

function toggleTheme() {
    const body = document.body;
    const btn = document.getElementById('themeBtn');
    
    body.classList.toggle('light-theme');
    
    if (body.classList.contains('light-theme')) {
        btn.textContent = '☀️ Light';
    } else {
        btn.textContent = '🌙 Dark';
    }
    
    localStorage.setItem('theme', body.classList.contains('light-theme') ? 'light' : 'dark');
}

document.addEventListener('keydown', (event) => {
    const key = event.key;
    
    if (key >= '0' && key <= '9') {
        appendNumber(key);
    } else if (key === '.') {
        appendNumber('.');
    } else if (key === '+' || key === '-' || key === '*' || key === '/') {
        appendOperator(key);
    } else if (key === 'Enter' || key === '=') {
        event.preventDefault();
        calculate();
    } else if (key === 'Backspace') {
        deleteLast();
    } else if (key === 'Escape') {
        clearDisplay();
    }
});

window.addEventListener('load', () => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'light') {
        toggleTheme();
    }
});

updateDisplay();