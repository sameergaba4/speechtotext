// Get all necessary HTML elements
const startBtn = document.getElementById('start');
const pauseResumeBtn = document.getElementById('pause-resume');
const stopBtn = document.getElementById('stop');
const newBtn = document.getElementById('new');
const compareBtn = document.getElementById('compare');
const sourceText = document.getElementById('source-text');
const userText = document.getElementById('user-text');
const incorrectWords = document.getElementById('incorrect-words');
const timerDisplay = document.getElementById('timer');
const accuracyDisplay = document.getElementById('accuracy');

// State variables
let recognition = null; // Stores the SpeechRecognition object
let timerInterval = null; // Stores the interval for the timer
let startTime = 0; // Stores the start time of the timer
let isPaused = false; // Tracks if the timer and recognition are paused

// --- Button Logic ---
startBtn.addEventListener('click', () => {
    startRecognition();
    startTimer();
    updateButtonState('start');
});

pauseResumeBtn.addEventListener('click', () => {
    if (isPaused) {
        resumeRecognition();
        resumeTimer();
    } else {
        pauseRecognition();
        pauseTimer();
    }
    isPaused = !isPaused;
    pauseResumeBtn.textContent = isPaused ? 'Resume' : 'Pause';
});

stopBtn.addEventListener('click', () => {
    stopRecognition();
    stopTimer();
    updateButtonState('stop');
});

newBtn.addEventListener('click', () => {
    stopRecognition();
    stopTimer();
    sourceText.value = '';
    userText.value = '';
    incorrectWords.value = '';
    accuracyDisplay.textContent = 'Accuracy: 0%';
    timerDisplay.textContent = '00:00:00';
    updateButtonState('new');
});

compareBtn.addEventListener('click', () => {
    compareTexts();
});

// Function to manage button states
function updateButtonState(state) {
    if (state === 'start') {
        startBtn.disabled = true;
        pauseResumeBtn.disabled = false;
        stopBtn.disabled = false;
        compareBtn.disabled = false;
        newBtn.disabled = false;
    } else if (state === 'stop' || state === 'new') {
        startBtn.disabled = false;
        pauseResumeBtn.disabled = true;
        stopBtn.disabled = true;
        pauseResumeBtn.textContent = 'Pause';
        isPaused = false;
    }
}
// Initially set button states
updateButtonState('new');

// --- Voice Recognition (Web Speech API) ---
function startRecognition() {
    // Check if the browser supports the Web Speech API
    if (!('webkitSpeechRecognition' in window)) {
        alert("Sorry, your browser doesn't support the Web Speech API. Please use a modern browser like Chrome or Edge.");
        return;
    }

    recognition = new webkitSpeechRecognition();
    recognition.continuous = true; // Keep listening after a pause
    recognition.interimResults = false; // Only return final results
    recognition.lang = 'en-US'; // Set language

    recognition.onresult = (event) => {
        const last = event.results.length - 1;
        const transcript = event.results[last][0].transcript;
        userText.value += transcript + ' ';
    };

    recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        stopRecognition();
        stopTimer();
        alert('An error occurred with voice recognition: ' + event.error);
    };

    recognition.onend = () => {
        console.log('Speech recognition service disconnected.');
    };
    
    // Start listening
    recognition.start();
    userText.placeholder = "Listening...";
}

function pauseRecognition() {
    if (recognition) {
        recognition.stop();
        userText.placeholder = "Paused...";
    }
}

function resumeRecognition() {
    if (recognition) {
        recognition.start();
        userText.placeholder = "Listening...";
    }
}

function stopRecognition() {
    if (recognition) {
        recognition.stop();
        recognition = null;
        userText.placeholder = "Your spoken words will appear here...";
    }
}

// --- Stopwatch Timer ---
function startTimer() {
    startTime = Date.now();
    timerInterval = setInterval(() => {
        const elapsedTime = Date.now() - startTime;
        const totalSeconds = Math.floor(elapsedTime / 1000);
        const hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const seconds = totalSeconds % 60;

        timerDisplay.textContent = 
            `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    }, 1000);
}

function pauseTimer() {
    clearInterval(timerInterval);
}

function resumeTimer() {
    startTime = Date.now() - (Date.now() - startTime);
    startTimer();
}

function stopTimer() {
    clearInterval(timerInterval);
}

// --- Text Comparison Algorithm (JavaScript) ---
function compareTexts() {
    const source = sourceText.value;
    const user = userText.value;

    if (!source || !user) {
        alert('Please provide both source text and your transcription to compare.');
        return;
    }

    // Step 1: Clean and normalize both strings
    const normalizeText = (text) => {
        return text.toLowerCase().replace(/[^\w\s]/g, '').replace(/\s+/g, ' ').trim();
    };

    const normalizedSource = normalizeText(source);
    const normalizedUser = normalizeText(user);

    // Step 2: Tokenize into lists of words
    const sourceWords = normalizedSource.split(' ');
    const userWords = normalizedUser.split(' ');
    
    if (sourceWords.length === 0) {
        accuracyDisplay.textContent = `Accuracy: 0%`;
        incorrectWords.value = 'Source text is empty.';
        return;
    }

    // Step 3 & 4: Compare and calculate accuracy
    const userWordsSet = new Set(userWords);
    let correctCount = 0;
    const incorrect = [];

    for (const word of sourceWords) {
        if (userWordsSet.has(word)) {
            correctCount++;
            userWordsSet.delete(word); // Remove the matched word to avoid double counting
        } else {
            incorrect.push(word);
        }
    }

    const accuracy = (correctCount / sourceWords.length) * 100;

    // Display the results
    accuracyDisplay.textContent = `Accuracy: ${accuracy.toFixed(2)}%`;
    incorrectWords.value = incorrect.join(', ');
}