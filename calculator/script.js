const display = document.getElementById('display');
const keys = document.querySelector('.keys');


const allowedChars = /[0-9+\-×÷*/%(). ]/;

// Insert value into display
function insert(value) {
  // Replace accidental double operators smartly
  const lastChar = display.value.slice(-1);

  // Auto-prepend '0' for leading '.' or '%'
  if (value === '.' && (!display.value || /[+\-×÷*/%(\s]$/.test(lastChar))) {
    display.value += '0.';
    return;
  }
  if (value === '%') {
    // Convert percent to " /100 " for evaluation, but show % to user
    display.value += '%';
    return;
  }

  display.value += value;
}

// Clear display
function clearDisplay() {
  display.value = '';
}

// Delete last character
function deleteLast() {
  display.value = display.value.slice(0, -1);
}

// Evaluate the expression safely
function evaluateExpression() {
  let expr = display.value;

  if (!expr.trim()) return;

  // Replace UI operators with JS ones
  expr = expr.replace(/×/g, '*').replace(/÷/g, '/');

  // Convert percentages: "50%" -> "(50/100)"
  expr = expr.replace(/(\d+(\.\d+)?)%/g, '($1/100)');

  // Allow only safe characters
  if (!/^[0-9+\-*/%().\s]*$/.test(expr)) {
    shake();
    return;
  }

  try {
    // Evaluate using Function to avoid scope leaks
    const result = Function(`"use strict"; return (${expr});`)();

    // Handle very long decimals
    const formatted =
      typeof result === 'number' && Number.isFinite(result)
        ? Number(result.toFixed(10)).toString()
        : result;

    display.value = formatted;
  } catch (e) {
    shake();
  }
}

// Button clicks
keys.addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;

  const action = btn.dataset.action;
  const value = btn.dataset.value;

  if (action === 'clear') return clearDisplay();
  if (action === 'delete') return deleteLast();
  if (action === 'equals') return evaluateExpression();
  if (value) return insert(value);
});

// Keyboard support
document.addEventListener('keydown', (e) => {
  const key = e.key;

  // Enter/Return
  if (key === 'Enter' || key === '=') {
    e.preventDefault();
    evaluateExpression();
    return;
  }

  // Clear (Escape)
  if (key === 'Escape') {
    e.preventDefault();
    clearDisplay();
    return;
  }

  // Delete
  if (key === 'Backspace') {
    deleteLast();
    return;
  }

  // Map common keys
  const map = {
    '*': '×',
    '/': '÷',
    '+': '+',
    '-': '−',
    '.': '.',
    '%': '%',
    '(': '(',
    ')': ')',
  };

  if (/[0-9]/.test(key)) {
    insert(key);
    return;
  }

  if (map[key]) {
    insert(map[key]);
    return;
  }
});

// Little feedback on errors
function shake() {
  display.classList.add('shake');
  setTimeout(() => display.classList.remove('shake'), 300);
}

// Visual shake effect via CSS class (injected)
const style = document.createElement('style');
style.innerHTML = `
  #display.shake { animation: shake 0.3s linear; }
  @keyframes shake {
    0% { transform: translateX(0); }
    25% { transform: translateX(-4px); }
    50% { transform: translateX(4px); }
    75% { transform: translateX(-3px); }
    100% { transform: translateX(0); }
  }
`;
document.head.appendChild(style);