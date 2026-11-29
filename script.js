let total = 0;
const meta = 5000;
let thermometerUpdateId = 0;
let thermometerCompletionHandler = null;
let thermometerCompletionTimer = null;
let confettiCleanupTimer = null;

document.addEventListener("DOMContentLoaded", () => {
    loadSavedValue();
});

function addMoney() {
    let amount = parseFloat(document.getElementById("amount").value);
    
    if (isNaN(amount) || amount <= 0) {
        alert("Digite um valor válido!");
        return;
    }

    total += amount;

    saveValue();
    document.getElementById("amount").value = "";
    showIfOverGoal();
}

function removeMoney() {
    let amount = parseFloat(document.getElementById("amount").value);
    
    if (isNaN(amount) || amount <= 0) {
        alert("Digite um valor válido!");
        return;
    }

    total -= amount;
    if (total < 0) total = 0;

    saveValue();
    document.getElementById("amount").value = "";
    showIfOverGoal();
}

function revealAmount() {
    updateThermometer(true, revealTotalAfterBar);
}

function showTotalOverlay() {
    let overlay = document.getElementById("total-overlay");
    let card = document.getElementById("total-card");
    overlay.hidden = false;
    card.hidden = false;
    card.querySelector(".overlay-close").focus();
}

function revealTotalAfterBar() {
    showTotalOverlay();
    celebrate();
}

function hideTotalOverlay() {
    let overlay = document.getElementById("total-overlay");
    let card = document.getElementById("total-card");
    overlay.hidden = true;
    card.hidden = true;
    document.querySelector(".container button:last-of-type").focus();
}

function showIfOverGoal() {
    let overlay = document.getElementById("total-overlay");
    let alreadyVisible = !overlay.hidden;

    if (total >= meta) {
        updateThermometer(true, revealTotalAfterBar);
        return;
    }

    document.querySelector(".container").classList.remove("celebrando");
    stopConfetti();

    if (alreadyVisible || thermometerCompletionHandler) {
        updateThermometer(true, revealTotalAfterBar);
    }
}

function formatMoney(value) {
    let [inteiro, centavos] = value.toFixed(2).split(".");
    return `${inteiro},${centavos}R$`;
}

function parseDisplayed(text) {
    let cleaned = text.replace("R$", "").trim();
    if (cleaned.includes(",")) {
        cleaned = cleaned.replace(/\./g, "").replace(",", ".");
    }
    let value = parseFloat(cleaned);
    return isNaN(value) ? 0 : value;
}

function updateThermometer(isInstant = false, onComplete = null) {
    let percentage = Math.min((total / meta) * 100, 100);
    let progress = document.querySelector(".progress");

    if (thermometerCompletionHandler) {
        progress.removeEventListener("transitionend", thermometerCompletionHandler);
        thermometerCompletionHandler = null;
    }
    if (thermometerCompletionTimer) {
        clearTimeout(thermometerCompletionTimer);
        thermometerCompletionTimer = null;
    }

    let updateId = ++thermometerUpdateId;
    let duration = isInstant ? 3000 : 7000;
    let currentHeight = parseFloat(getComputedStyle(progress).height) || 0;
    let targetHeight = progress.parentElement.clientHeight * percentage / 100;
    progress.style.transition = `height ${duration}ms ease-in-out, background ${duration}ms ease-in-out`;

    let completed = false;
    function finishTransition() {
        if (completed || updateId !== thermometerUpdateId) return;
        completed = true;
        if (thermometerCompletionHandler) {
            progress.removeEventListener("transitionend", thermometerCompletionHandler);
            thermometerCompletionHandler = null;
        }
        if (thermometerCompletionTimer) {
            clearTimeout(thermometerCompletionTimer);
            thermometerCompletionTimer = null;
        }
        if (onComplete) onComplete();
    }

    if (Math.abs(currentHeight - targetHeight) < 1) {
        progress.style.height = `${percentage}%`;
        finishTransition();
    } else {
        thermometerCompletionHandler = (event) => {
            if (event.target === progress && event.propertyName === "height") {
                finishTransition();
            }
        };
        progress.addEventListener("transitionend", thermometerCompletionHandler);
        thermometerCompletionTimer = setTimeout(finishTransition, duration + 150);
        progress.style.height = `${percentage}%`;
    }

    if (total >= meta || percentage >= 100) {
        progress.style.background = "#305020";
    } else if (percentage < 50) {
        progress.style.background = "#e06020";
    } else {
        progress.style.background = "#f09020";
    }

    animateValueDisplay(total);
}

let valueAnimationId = 0;

function animateValueDisplay(finalValue) {
    let valueDisplay = document.querySelector(".value-display");
    let startValue = parseDisplayed(valueDisplay.textContent);
    let duration = 3000;
    let runId = ++valueAnimationId;
    let startTime = null;

    function updateValue(timestamp) {
        if (runId !== valueAnimationId) return;
        if (!startTime) startTime = timestamp;
        let progress = (timestamp - startTime) / duration;
        if (progress > 1) progress = 1;

        let currentValue = startValue + (finalValue - startValue) * progress;
        valueDisplay.textContent = formatMoney(currentValue);

        if (progress < 1) {
            requestAnimationFrame(updateValue);
        }
    }

    requestAnimationFrame(updateValue);
}

function celebrate() {
    let container = document.querySelector(".container");
    container.classList.remove("celebrando");
    void container.offsetWidth;
    container.classList.add("celebrando");
    stopConfetti();
    launchConfetti();
}

function launchConfetti() {
    if (confettiCleanupTimer) return;

    let layer = document.querySelector(".confetti");
    if (!layer) {
        layer = document.createElement("div");
        layer.className = "confetti";
        document.body.appendChild(layer);
    }

    let colors = ["#f4ead4", "#f09020", "#e06020", "#ffffff", "#d7e4c4"];

    for (let i = 0; i < 60; i++) {
        let piece = document.createElement("span");
        piece.style.left = `${Math.random() * 100}%`;
        piece.style.background = colors[i % colors.length];
        piece.style.width = `${6 + Math.random() * 8}px`;
        piece.style.height = `${10 + Math.random() * 12}px`;
        piece.style.borderRadius = Math.random() > 0.5 ? "50%" : "2px";
        piece.style.setProperty("--rotation", `${360 + Math.random() * 1080}deg`);
        piece.style.setProperty("--drift", `${(Math.random() - 0.5) * 240}px`);
        piece.style.animationDelay = `${Math.random() * 0.5}s`;
        piece.style.animationDuration = `${2.2 + Math.random() * 1.6}s`;
        piece.addEventListener("animationend", () => piece.remove());
        layer.appendChild(piece);
    }

    confettiCleanupTimer = setTimeout(() => {
        layer.remove();
        confettiCleanupTimer = null;
    }, 4600);
}

function stopConfetti() {
    if (confettiCleanupTimer) {
        clearTimeout(confettiCleanupTimer);
        confettiCleanupTimer = null;
    }
    let layer = document.querySelector(".confetti");
    if (layer) layer.remove();
}

function saveValue() {
    localStorage.setItem("totalDonations", total);
}

function loadSavedValue() {
    let savedValue = localStorage.getItem("totalDonations");
    if (savedValue) {
        total = parseFloat(savedValue);
    }
}