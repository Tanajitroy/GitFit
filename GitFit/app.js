// --- STATE MANAGEMENT ---
let workouts = JSON.parse(localStorage.getItem('workouts')) || [];
const DAILY_GOAL = 3;

// Timer Variables
let timerInterval = null;
let timeLeft = 20; // Default Tabata interval (20 seconds)
let isPaused = true;

// --- DOM ELEMENTS ---
const progressBar = document.querySelector('.progress-ring__bar');
const progressPercentage = document.getElementById('progress-percentage');
const progressGoal = document.getElementById('progress-goal');

const timerDisplay = document.getElementById('timer-display');
const timerStatus = document.getElementById('timer-status');
const btnStart = document.getElementById('btn-start');
const btnPause = document.getElementById('btn-pause');
const btnReset = document.getElementById('btn-reset');

const workoutForm = document.getElementById('workout-form');
const workoutType = document.getElementById('workout-type');
const workoutDuration = document.getElementById('workout-duration');
const workoutList = document.getElementById('workout-list');

// --- PROGRESS RING LOGIC ---
const RADIUS = 70;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

function updateProgress() {
    const todayCount = workouts.length; // Simplified metric: number of sessions completed today
    const percentage = Math.min(Math.round((todayCount / DAILY_GOAL) * 100), 100);
    
    // Update Text
    progressPercentage.innerText = `${percentage}%`;
    progressGoal.innerText = `${todayCount} / ${DAILY_GOAL} Workouts`;
    
    // Calculate SVG offset stroke
    const offset = CIRCUMFERENCE - (percentage / 100) * CIRCUMFERENCE;
    progressBar.style.strokeDashoffset = offset;
}

// --- TIMER LOGIC ---
function formatTime(seconds) {
    const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
    const secs = (seconds % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
}

function startTimer() {
    if (!timerInterval) {
        isPaused = false;
        timerStatus.innerText = "WORK!";
        timerStatus.style.color = "var(--success)";
        btnStart.disabled = true;
        btnPause.disabled = false;

        timerInterval = setInterval(() => {
            if (timeLeft > 0) {
                timeLeft--;
                timerDisplay.innerText = formatTime(timeLeft);
            } else {
                clearInterval(timerInterval);
                timerInterval = null;
                timerStatus.innerText = "DONE!";
                timerStatus.style.color = "var(--primary)";
                // Automatically log the completed HIIT session
                logWorkout("HIIT / Tabata", 1); 
                resetTimerState(20);
            }
        }, 1000);
    }
}

function pauseTimer() {
    clearInterval(timerInterval);
    timerInterval = null;
    isPaused = true;
    timerStatus.innerText = "PAUSED";
    timerStatus.style.color = "var(--warning)";
    btnStart.disabled = false;
    btnPause.disabled = true;
}

function resetTimerState(defaultSeconds) {
    clearInterval(timerInterval);
    timerInterval = null;
    timeLeft = defaultSeconds;
    isPaused = true;
    timerDisplay.innerText = formatTime(timeLeft);
    timerStatus.innerText = "READY";
    timerStatus.style.color = "var(--warning)";
    btnStart.disabled = false;
    btnPause.disabled = true;
}

// --- WORKOUT LOGGING LOGIC ---
function renderWorkouts() {
    workoutList.innerHTML = '';
    workouts.forEach((workout) => {
        const li = document.createElement('li');
        li.className = 'workout-item';
        li.innerHTML = `
            <span><strong>${workout.type}</strong></span>
            <span style="color: var(--text-muted);">${workout.duration} mins</span>
        `;
        workoutList.appendChild(li);
    });
}

function logWorkout(type, duration) {
    const newWorkout = {
        id: Date.now(),
        type: type,
        duration: parseInt(duration)
    };
    workouts.push(newWorkout);
    localStorage.setItem('workouts', JSON.stringify(workouts));
    
    renderWorkouts();
    updateProgress();
}

// --- EVENT LISTENERS ---
btnStart.addEventListener('click', startTimer);
btnPause.addEventListener('click', pauseTimer);
btnReset.addEventListener('click', () => resetTimerState(20));

workoutForm.addEventListener('submit', (e) => {
    e.preventDefault();
    logWorkout(workoutType.value, workoutDuration.value);
    workoutForm.reset();
});

// --- INITIALIZE APP ---
// Set explicit layout constants on run
progressBar.style.strokeDasharray = `${CIRCUMFERENCE} ${CIRCUMFERENCE}`;
renderWorkouts();
updateProgress();
resetTimerState(20);