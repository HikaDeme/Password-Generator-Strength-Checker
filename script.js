const tabs = document.querySelectorAll('.tab');
const contents = document.querySelectorAll('.tab-content');
const generatedPasswordEl = document.getElementById('generatedPassword');
const lengthEl = document.getElementById('length');
const lengthValue = document.getElementById('lengthValue');
const generatedStrengthEl = document.getElementById('generatedStrength');
const testInput = document.getElementById('testInput');
const testStrengthEl = document.getElementById('testStrength');
const upperCb = document.getElementById('includeUpper');
const numbersCb = document.getElementById('includeNumbers');
const symbolsCb = document.getElementById('includeSymbols');
const excludeCb = document.getElementById('excludeSimilar');
const copyMsg = document.getElementById('copyMsg');

// Tab switching
tabs.forEach(tab => {
    tab.addEventListener('click', () => {
        const target = tab.dataset.tab;
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        contents.forEach(c => c.classList.remove('active'));
        document.getElementById(target).classList.add('active');
    });
});

// Password generation
function generatePassword() {
    const length = +lengthEl.value;
    let chars = 'abcdefghijklmnopqrstuvwxyz';
    if (upperCb.checked) chars += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    if (numbersCb.checked) chars += '0123456789';
    if (symbolsCb.checked) chars += '!@#$%^&*()_+~`|}{[]:;?><,./-=';
    if (excludeCb.checked) chars = chars.replace(/[l1IoO0]/g, '');

    if (chars === '') {
        generatedPasswordEl.textContent = 'Select at least one option!';
        generatedStrengthEl.textContent = 'Strength: -';
        generatedStrengthEl.querySelector('.bar').style.width = '0%';
        return;
    }

    let password = '';
    for (let i = 0; i < length; i++) {
        password += chars.charAt(Math.floor(Math.random() * chars.length));
    }

    generatedPasswordEl.textContent = password;
    checkStrength(password, generatedStrengthEl);
    saveSettings(password);
}

// Strength checker
function checkStrength(password, strengthEl) {
    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;

    const bar = strengthEl.querySelector('.bar');
    if (!password || password.includes('Select')) {
        strengthEl.textContent = 'Strength: -';
        bar.style.width = '0%';
        return;
    }

    if (strength <= 1) {
        strengthEl.textContent = 'Strength: Weak';
        strengthEl.className = 'strength weak';
        bar.style.width = '20%';
        bar.style.background = '#ff4d4d';
    } else if (strength <= 3) {
        strengthEl.textContent = 'Strength: Medium';
        strengthEl.className = 'strength medium';
        bar.style.width = '60%';
        bar.style.background = '#ffc107';
    } else {
        strengthEl.textContent = 'Strength: Strong';
        strengthEl.className = 'strength strong';
        bar.style.width = '100%';
        bar.style.background = '#28a745';
    }
}

// Copy to clipboard
function copyGenerated() {
    const text = generatedPasswordEl.textContent;
    if (!text || text.includes('Select')) return;
    navigator.clipboard.writeText(text).then(() => {
        copyMsg.textContent = 'Copied!';
        setTimeout(() => { copyMsg.textContent = ''; }, 2000);
    });
}

// Toggle password visibility
function toggleVisibility() {
    testInput.type = testInput.type === 'password' ? 'text' : 'password';
}

// Save/Load settings
function saveSettings(password = '') {
    const settings = {
        length: lengthEl.value,
        upper: upperCb.checked,
        numbers: numbersCb.checked,
        symbols: symbolsCb.checked,
        excludeSimilar: excludeCb.checked,
        last: password || generatedPasswordEl.textContent
    };
    localStorage.setItem('pwgen_settings', JSON.stringify(settings));
}

function loadSettings() {
    const saved = JSON.parse(localStorage.getItem('pwgen_settings'));
    if (saved) {
        lengthEl.value = saved.length;
        lengthValue.textContent = saved.length;
        upperCb.checked = saved.upper;
        numbersCb.checked = saved.numbers;
        symbolsCb.checked = saved.symbols;
        excludeCb.checked = saved.excludeSimilar || false;
        if (saved.last) {
            generatedPasswordEl.textContent = saved.last;
            checkStrength(saved.last, generatedStrengthEl);
        }
    }
}

// Event listeners
lengthEl.addEventListener('input', () => {
    lengthValue.textContent = lengthEl.value;
    saveSettings();
});

[upperCb, numbersCb, symbolsCb, excludeCb].forEach(cb => {
    cb.addEventListener('change', saveSettings);
});

testInput.addEventListener('input', () => checkStrength(testInput.value, testStrengthEl));

// Initialize
loadSettings();

// Service Worker Registration
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('sw.js').then(registration => {
            console.log('ServiceWorker registration successful');
        }).catch(err => {
            console.log('ServiceWorker registration failed: ', err);
        });
    });
}