const $one = document.querySelector.bind(document);
const $all = document.querySelectorAll.bind(document);

// Debug: Check if script is running
// alert('Script loaded');

// Common languages with their codes and names
const LANGUAGES = [
    { code: 'en', name: 'English' },
    { code: 'es', name: 'Spanish' },
    { code: 'fr', name: 'French' },
    { code: 'de', name: 'German' },
    { code: 'it', name: 'Italian' },
    { code: 'pt', name: 'Portuguese' },
    { code: 'nl', name: 'Dutch' },
    { code: 'ru', name: 'Russian' },
    { code: 'zh', name: 'Chinese' },
    { code: 'ja', name: 'Japanese' },
    { code: 'ar', name: 'Arabic' }
];

// State
let currentInputLang = null;
let currentOutputLang = null;
let apiKey = null;

// DOM elements - will be initialized in init()
let inputText, outputText, inputLangText, outputLangText;
let inputLangMenu, outputLangMenu, swapButton;
let apiKeyModal, apiKeyInput, saveApiKeyBtn, toggleKeyVisibilityBtn, eyeIcon;
let changeApiKeyBtn;

// Initialize the app
const init = () => {
    // Initialize DOM elements
    inputText = $one('#input-text');
    outputText = $one('#output-text');
    inputLangText = $one('#input-lang-text');
    outputLangText = $one('#output-lang-text');
    inputLangMenu = $one('#input-lang-menu');
    outputLangMenu = $one('#output-lang-menu');
    swapButton = $one('#swap-languages');
    apiKeyModal = $one('#apiKeyModal');
    apiKeyInput = $one('#api-key-input');
    saveApiKeyBtn = $one('#save-api-key');
    toggleKeyVisibilityBtn = $one('#toggle-key-visibility');
    eyeIcon = $one('#eye-icon');
    changeApiKeyBtn = $one('#change-api-key');

    loadApiKey();
    populateLanguageMenus();
    setupEventListeners();
};

// Check if Bootstrap is loaded
const isBootstrapReady = () => {
    return typeof bootstrap !== 'undefined' && bootstrap.Modal;
};

// Load API key from localStorage (with fallback for restricted environments)
const loadApiKey = () => {
    try {
        apiKey = localStorage.getItem('mistral-api-key');
    } catch (e) {
        // localStorage not available (tracking prevention, private mode, etc.)
        apiKey = null;
        console.warn('localStorage not available:', e);
    }
    if (!apiKey) {
        // Force show modal
        if (isBootstrapReady()) {
            showApiKeyModal();
        } else {
            // Bootstrap not ready yet, wait and retry
            setTimeout(loadApiKey, 100);
        }
    }
};

// Save API key to localStorage (with fallback)
const saveApiKeyToStorage = (key) => {
    try {
        localStorage.setItem('mistral-api-key', key);
        return true;
    } catch (e) {
        console.warn('Could not save to localStorage:', e);
        return false;
    }
};

// Show API key modal
const showApiKeyModal = () => {
    if (!isBootstrapReady()) {
        setTimeout(showApiKeyModal, 100);
        return;
    }
    const modal = new bootstrap.Modal(apiKeyModal);
    modal.show();
    apiKeyInput.focus();
};

// Validate API key format (accept any non-empty string of reasonable length)
const isValidApiKey = (key) => {
    return key && key.length >= 20;
};

// Save API key to localStorage
const saveApiKey = () => {
    const key = apiKeyInput.value.trim();
    if (!key) {
        alert('Please enter an API key');
        return;
    }
    if (!isValidApiKey(key)) {
        alert('Please enter a valid API key (at least 20 characters).');
        return;
    }
    apiKey = key;
    saveApiKeyToStorage(key);
    if (isBootstrapReady()) {
        bootstrap.Modal.getInstance(apiKeyModal).hide();
    }
    apiKeyInput.value = '';
};

// Toggle API key visibility
const toggleKeyVisibilityHandler = () => {
    if (apiKeyInput && apiKeyInput.type === 'password') {
        apiKeyInput.type = 'text';
        eyeIcon.innerHTML = `
            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
            <line x1="1" y1="1" x2="23" y2="23"/>
        `;
    } else {
        apiKeyInput.type = 'password';
        eyeIcon.innerHTML = `
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
            <circle cx="12" cy="12" r="3"/>
        `;
    }
};

// Populate language dropdown menus
const populateLanguageMenus = () => {
    LANGUAGES.forEach(lang => {
        const inputItem = document.createElement('li');
        inputItem.innerHTML = `<a class="dropdown-item" href="#" data-code="${lang.code}">${lang.name}</a>`;
        inputLangMenu.appendChild(inputItem);

        const outputItem = document.createElement('li');
        outputItem.innerHTML = `<a class="dropdown-item" href="#" data-code="${lang.code}">${lang.name}</a>`;
        outputLangMenu.appendChild(outputItem);
    });
};

// Clear API key (for testing)
const clearApiKey = () => {
    apiKey = null;
    try {
        localStorage.removeItem('mistral-api-key');
    } catch (e) {
        console.warn('Could not clear localStorage:', e);
    }
};

// Set input language
const setInputLanguage = (code) => {
    currentInputLang = code;
    const lang = LANGUAGES.find(l => l.code === code);
    inputLangText.textContent = lang ? lang.name : 'Select Language';
    attemptTranslation();
};

// Set output language
const setOutputLanguage = (code) => {
    currentOutputLang = code;
    const lang = LANGUAGES.find(l => l.code === code);
    outputLangText.textContent = lang ? lang.name : 'Select Language';
    attemptTranslation();
};

// Swap input and output languages
const swapLanguages = () => {
    const temp = currentInputLang;
    currentInputLang = currentOutputLang;
    currentOutputLang = temp;

    const tempText = inputLangText.textContent;
    inputLangText.textContent = outputLangText.textContent;
    outputLangText.textContent = tempText;

    attemptTranslation();
};

// Attempt translation if both languages and API key are set
const attemptTranslation = () => {
    if (!apiKey) {
        showApiKeyModal();
        return;
    }
    if (!currentInputLang || !currentOutputLang || !inputText || !outputText) return;
    if (!inputText.value.trim()) {
        outputText.value = '';
        return;
    }
    translateText();
};

// Translate text using Mistral API
const translateText = async () => {
    const text = inputText.value.trim();
    if (!text) {
        outputText.value = '';
        return;
    }

    // Show loading state
    outputText.classList.add('loading');
    outputText.value = '';

    try {
        const response = await fetch('https://api.mistral.ai/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: 'mistral-tiny',
                messages: [
                    {
                        role: 'system',
                        content: 'You are a translation assistant. Return ONLY the translated text, without any explanations, notes, or additional context.'
                    },
                    {
                        role: 'user',
                        content: `Translate this from ${currentInputLang} to ${currentOutputLang}: ${text}`
                    }
                ],
                temperature: 0.2,
                max_tokens: 500
            })
        });

        if (!response.ok) {
            throw new Error(`API Error: ${response.status} - ${response.statusText}`);
        }

        const data = await response.json();
        const translation = data.choices?.[0]?.message?.content || '';
        outputText.value = translation;
    } catch (error) {
        console.error('Translation error:', error);
        outputText.value = 'Error: ' + error.message;
    } finally {
        outputText.classList.remove('loading');
    }
};

// Setup event listeners
const setupEventListeners = () => {
    // Language menu clicks
    inputLangMenu.addEventListener('click', (e) => {
        e.preventDefault();
        const item = e.target.closest('.dropdown-item');
        if (item) {
            const code = item.dataset.code;
            setInputLanguage(code);
        }
    });

    outputLangMenu.addEventListener('click', (e) => {
        e.preventDefault();
        const item = e.target.closest('.dropdown-item');
        if (item) {
            const code = item.dataset.code;
            setOutputLanguage(code);
        }
    });

    // Swap button
    swapButton.addEventListener('click', swapLanguages);

    // Input text changes
    inputText.addEventListener('input', () => {
        // Debounce translation
        clearTimeout(inputText._debounceTimer);
        inputText._debounceTimer = setTimeout(attemptTranslation, 500);
    });

    // API key modal
    saveApiKeyBtn.addEventListener('click', saveApiKey);
    
    apiKeyInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            saveApiKey();
        }
    });

    if (toggleKeyVisibilityBtn) {
        toggleKeyVisibilityBtn.addEventListener('click', toggleKeyVisibilityHandler);
    }

    // Change API key button
    if (changeApiKeyBtn) {
        changeApiKeyBtn.addEventListener('click', () => {
            apiKey = null;
            try {
                localStorage.removeItem('mistral-api-key');
            } catch (e) {
                console.warn('Could not clear localStorage:', e);
            }
            showApiKeyModal();
        });
    }

    // Close modal on outside click shouldn't clear the key
    if (apiKeyModal) {
        apiKeyModal.addEventListener('hidden.bs.modal', () => {
            if (!apiKey) {
                // If modal was closed without saving, show it again
                setTimeout(showApiKeyModal, 300);
            }
        });
    }
};

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
