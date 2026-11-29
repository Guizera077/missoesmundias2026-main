let total = 0;
const meta = 5000;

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
    document.querySelector(".value-display").style.visibility = "visible";
    updateThermometer(true);
    if (total >= meta) celebrate();
}

function showIfOverGoal() {
    let valueDisplay = document.querySelector(".value-display");
    let alreadyVisible = valueDisplay.style.visibility === "visible";

    if (total >= meta) {
        valueDisplay.style.visibility = "visible";
        updateThermometer(true);
        celebrate();
        return;
    }

    document.querySelector(".container").classList.remove("celebrando");
    stopConfetti();

    if (alreadyVisible) {
        updateThermometer(true);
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

function updateThermometer(isInstant = false) {
    let percentage = Math.min((total / meta) * 100, 100);
    let progress = document.querySelector(".progress");
    
    progress.style.transition = isInstant ? "height 3s ease-in-out, background 3s ease-in-out" : "height 7s ease-in-out, background 7s ease-in-out";
    progress.style.height = `${percentage}%`;

    if (total > meta || percentage >= 100) {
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
    launchConfetti();
}

let confettiTimer = null;

function launchConfetti() {
    if (confettiTimer) return;

    let layer = document.querySelector(".confetti");
    if (!layer) {
        layer = document.createElement("div");
        layer.className = "confetti";
        document.body.appendChild(layer);
    }

    let colors = ["#f4ead4", "#f09020", "#e06020", "#ffffff", "#d7e4c4"];

    function burst() {
        for (let i = 0; i < 16; i++) {
            let piece = document.createElement("span");
            piece.style.left = `${Math.random() * 100}%`;
            piece.style.background = colors[i % colors.length];
            piece.style.animationDelay = `${Math.random() * 0.4}s`;
            piece.style.animationDuration = `${1.6 + Math.random() * 1.4}s`;
            piece.addEventListener("animationend", () => piece.remove());
            layer.appendChild(piece);
        }
    }

    burst();
    confettiTimer = setInterval(burst, 700);
}

function stopConfetti() {
    if (confettiTimer) {
        clearInterval(confettiTimer);
        confettiTimer = null;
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
    document.querySelector(".value-display").style.visibility = "hidden";
}