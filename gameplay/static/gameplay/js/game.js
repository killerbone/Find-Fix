// ==========================================================================
// Advanced Core Gameplay Engine - Find & Fix Adventure (5 Levels)
// ==========================================================================

// Web Audio API Synthesizer for friendly sound triggers
const AudioEngine = {
    ctx: null,
    init() {
        if (!this.ctx) {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        }
    },
    playTone(freq, type, duration, delay = 0) {
        try {
            this.init();
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(freq, this.ctx.currentTime + delay);
            
            gain.gain.setValueAtTime(0.1, this.ctx.currentTime + delay);
            gain.gain.exponentialRampToValueAtTime(0.00001, this.ctx.currentTime + delay + duration);
            
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            
            osc.start(this.ctx.currentTime + delay);
            osc.stop(this.ctx.currentTime + delay + duration);
        } catch(e) {}
    },
    playSuccess() {
        // Bright friendly chime
        this.playTone(523.25, 'sine', 0.15, 0);    // C5
        this.playTone(659.25, 'sine', 0.25, 0.12); // E5
    },
    playQuizWin() {
        // Double triumphant arpeggio
        this.playTone(587.33, 'triangle', 0.15, 0);
        this.playTone(880.00, 'triangle', 0.3, 0.15);
    },
    playQuizLoss() {
        // Soft low warning tone
        this.playTone(300, 'sawtooth', 0.3, 0);
        this.playTone(250, 'sawtooth', 0.4, 0.2);
    },
    playLevelComplete() {
        // Happy fanfare
        this.playTone(523.25, 'triangle', 0.15, 0);
        this.playTone(659.25, 'triangle', 0.15, 0.12);
        this.playTone(783.99, 'triangle', 0.15, 0.24);
        this.playTone(1046.50, 'triangle', 0.4, 0.36);
    }
};

// Global State
let currentScore = 0;
let remainingHazards = 0;
let totalHazards = 0;
let timerInterval = null;
let secondsRemaining = 120;
let activeQuizAnswer = '';
let activeEducationalMsg = '';

document.addEventListener('DOMContentLoaded', () => {
    // Persistent Score Setup
    if (sessionStorage.getItem('findnfix_score')) {
        currentScore = parseInt(sessionStorage.getItem('findnfix_score'), 10);
    } else {
        currentScore = 0;
    }
    updateScoreDisplay();

    // Setup active level interactions
    const hotspots = document.querySelectorAll('.hazard-hotspot');
    if (hotspots.length > 0) {
        totalHazards = hotspots.length;
        remainingHazards = totalHazards;
        updateHazardsCounter();
        startTimer();

        hotspots.forEach(spot => {
            spot.addEventListener('click', (e) => {
                handleHazardClick(e.currentTarget);
            });
        });
    }

    // Process Result Page Dynamic Score Mapping
    const finalDisplay = document.getElementById('final-score-display');
    if (finalDisplay) {
        finalDisplay.textContent = currentScore;
        evaluateFinalBadge(currentScore);
        AudioEngine.playLevelComplete();
        triggerConfetti(60); // Extra heavy confetti stream for finishing the course!
    }
});

function startNewGame() {
    sessionStorage.setItem('findnfix_score', '0');
    currentScore = 0;
}

function updateScoreDisplay() {
    const display = document.getElementById('score-display');
    if (display) display.textContent = currentScore;
}

function updateHazardsCounter() {
    const countSpan = document.getElementById('remaining-count');
    if (countSpan) countSpan.textContent = remainingHazards;
}

// 1. Hotspot Identification Trigger
function handleHazardClick(element) {
    if (element.classList.contains('found')) return;

    // Discovery Points (+10)
    AudioEngine.playSuccess();
    element.classList.add('found');
    element.classList.remove('hinted');

    currentScore += 10;
    sessionStorage.setItem('findnfix_score', currentScore.toString());
    updateScoreDisplay();

    remainingHazards--;
    updateHazardsCounter();

    // Populate Modal Quiz Challenge Data
    const qText = element.getAttribute('data-q') || "What is the safest way to handle this electrical hazard?";
    const optA = element.getAttribute('data-opt-a') || "A. Touch it carefully";
    const optB = element.getAttribute('data-opt-b') || "B. Tell an adult and stay away";
    const optC = element.getAttribute('data-opt-c') || "C. Ignore it completely";
    activeQuizAnswer = element.getAttribute('data-ans') || "B";
    activeEducationalMsg = element.getAttribute('data-explanation') || "Always maintain a safe distance from exposed electrical elements.";

    // Render Quiz View in Modal
    setupModalQuizView(qText, optA, optB, optC);
}

function setupModalQuizView(question, a, b, c) {
    const modal = document.getElementById('safety-modal');
    const qEl = document.getElementById('fix-question-text');
    const btnA = document.getElementById('btn-fix-a');
    const btnB = document.getElementById('btn-fix-b');
    const btnC = document.getElementById('btn-fix-c');
    const feedbackBox = document.getElementById('quiz-feedback-box');
    const continueBtn = document.getElementById('modal-continue-btn');

    if (modal && qEl && btnA) {
        qEl.textContent = question;
        btnA.textContent = a;
        btnB.textContent = b;
        btnC.textContent = c;

        // Reset classes and enablement
        [btnA, btnB, btnC].forEach(btn => {
            btn.disabled = false;
            btn.className = 'btn-fix';
        });

        feedbackBox.style.display = 'none';
        continueBtn.style.display = 'none';
        modal.style.display = 'flex';
    }
}

// 2. Safety Solution Option Processing
function handleQuizAnswer(selectedLetter) {
    const btnA = document.getElementById('btn-fix-a');
    const btnB = document.getElementById('btn-fix-b');
    const btnC = document.getElementById('btn-fix-c');
    const feedbackBox = document.getElementById('quiz-feedback-box');
    const fbTitle = document.getElementById('quiz-feedback-title');
    const fbMsg = document.getElementById('modal-explanation');
    const bonusBadge = document.getElementById('quiz-bonus-points');
    const continueBtn = document.getElementById('modal-continue-btn');

    // Disable choices
    [btnA, btnB, btnC].forEach(btn => btn.disabled = true);

    const buttonMap = { 'A': btnA, 'B': btnB, 'C': btnC };
    const clickedBtn = buttonMap[selectedLetter];
    const correctBtn = buttonMap[activeQuizAnswer];

    feedbackBox.style.display = 'block';
    fbMsg.textContent = activeEducationalMsg;

    if (selectedLetter === activeQuizAnswer) {
        // Correct Choice (+10 Bonus Points!)
        AudioEngine.playQuizWin();
        clickedBtn.classList.add('correct');
        feedbackBox.className = 'quiz-feedback-box success';
        fbTitle.textContent = "Correct Safety Solution! ✅";
        bonusBadge.style.display = 'inline-block';

        currentScore += 10;
        sessionStorage.setItem('findnfix_score', currentScore.toString());
        updateScoreDisplay();
        triggerConfetti(15); // Little burst for answering correctly
    } else {
        // Wrong Choice — 0 points, show red X feedback
        AudioEngine.playQuizLoss();
        if (clickedBtn) clickedBtn.classList.add('wrong');
        if (correctBtn) correctBtn.classList.add('correct'); // Reveal correct answer

        // No points change — neither add nor subtract
        feedbackBox.className = 'quiz-feedback-box error';
        fbTitle.textContent = "❌ Incorrect! Try to remember for next time.";
        bonusBadge.style.display = 'none';
    }

    // Reveal final step controller
    continueBtn.style.display = 'inline-flex';
}

function closeSafetyModal() {
    const modal = document.getElementById('safety-modal');
    if (modal) modal.style.display = 'none';

    // Verify final scenario unlock
    if (remainingHazards <= 0) {
        clearInterval(timerInterval);
        setTimeout(() => {
            showLevelCompleteOverlay();
        }, 600);
    }
}

function showLevelCompleteOverlay() {
    AudioEngine.playLevelComplete();
    triggerConfetti(35);
    const frame = document.querySelector('.scene-frame');
    const nextUrl = document.getElementById('next-level-url')?.value || "#";
    const nextText = document.getElementById('next-level-text')?.value || "Next Level";

    if (frame) {
        const overlay = document.createElement('div');
        overlay.className = 'level-complete-overlay';
        overlay.innerHTML = `
            <h2 class="complete-title">Zone Cleared! 🎉</h2>
            <p class="complete-subtitle">Brilliant observation! You safely managed all public electrical risks here.</p>
            <a href="${nextUrl}" class="btn btn-primary btn-rounded">${nextText}</a>
        `;
        frame.appendChild(overlay);
    }
}

function showHint() {
    const hotspots = document.querySelectorAll('.hazard-hotspot:not(.found)');
    if (hotspots.length === 0) return;

    // Remove existing hints first
    document.querySelectorAll('.hazard-hotspot.hinted').forEach(h => h.classList.remove('hinted'));

    // Pick a random unfound hotspot
    const targetSpot = hotspots[Math.floor(Math.random() * hotspots.length)];
    targetSpot.classList.add('hinted');

    // Scroll the scene into view smoothly and focus on the hint
    targetSpot.scrollIntoView({ behavior: 'smooth', block: 'center' });

    // Auto-remove hint after 5 seconds
    setTimeout(() => targetSpot.classList.remove('hinted'), 5000);
}

function startTimer() {
    const display = document.getElementById('timer-display');
    if (!display) return;
    timerInterval = setInterval(() => {
        if (secondsRemaining > 0) {
            secondsRemaining--;
            const mins = Math.floor(secondsRemaining / 60);
            const secs = secondsRemaining % 60;
            display.textContent = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
            // Turn timer red in last 30 seconds
            if (secondsRemaining <= 30) {
                display.style.color = 'var(--danger)';
                display.style.animation = secondsRemaining <= 10 ? 'bouncePop 0.5s ease-in-out infinite' : '';
            }
        } else {
            clearInterval(timerInterval);
            display.textContent = '00:00';
            display.style.color = 'var(--danger)';
            showTimesUpModal();
        }
    }, 1000);
}

function showTimesUpModal() {
    // Disable all remaining hotspots
    document.querySelectorAll('.hazard-hotspot:not(.found)').forEach(h => {
        h.style.pointerEvents = 'none';
        h.style.opacity = '0.4';
    });
    // Close safety modal if open
    const safetyModal = document.getElementById('safety-modal');
    if (safetyModal) safetyModal.style.display = 'none';
    // Show time's up modal
    const modal = document.getElementById('timesup-modal');
    if (modal) modal.style.display = 'flex';
}

function restartLevel() {
    // Reload the current page to restart this level
    // Keep the score from before this level (subtract points earned this attempt)
    location.reload();
}

// Dynamic Badge Evaluation for the Final Summary View
function evaluateFinalBadge(score) {
    const titleSlot = document.getElementById('badge-title-slot');
    if (!titleSlot) return;

    let titleText = "Beginner Safety Ranger";
    let colorHex = "#3182CE"; // blue

    if (score >= 260) {
        titleText = "Electrical Safety Hero ⚡🏆";
        colorHex = "#FF5C00"; // vibrant orange
    } else if (score >= 150) {
        titleText = "Energy Protector 🛡️🔋";
        colorHex = "#38A169"; // success green
    }

    titleSlot.textContent = titleText;
    titleSlot.style.color = colorHex;
}

// Confetti Overlay Streamer
function triggerConfetti(count = 25) {
    const container = document.getElementById('confetti-container');
    if (!container) return;

    const colors = ['#FFB800', '#FF5C00', '#00D1FF', '#38A169', '#E53E3E', '#9F7AEA'];
    for (let i = 0; i < count; i++) {
        const piece = document.createElement('div');
        piece.className = 'confetti-piece';
        piece.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        piece.style.left = `${Math.random() * 100}vw`;
        piece.style.animationDuration = `${1.2 + Math.random() * 2}s`;
        piece.style.animationDelay = `${Math.random() * 0.5}s`;
        container.appendChild(piece);

        // Remove element post drop
        setTimeout(() => piece.remove(), 4000);
    }
}
