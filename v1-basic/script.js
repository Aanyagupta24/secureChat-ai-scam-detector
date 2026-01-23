const chat = document.getElementById("chat");
const form = document.getElementById("chatForm");
const input = document.getElementById("userInput");
let voices = [];

function loadVoices() {
    voices = speechSynthesis.getVoices();
}

speechSynthesis.onvoiceschanged = loadVoices;
loadVoices();


function addMessage(text, type, risk = "") {
    const div = document.createElement("div");
    div.className = `bubble ${type} ${risk}`;
    div.innerText = text;
    chat.appendChild(div);
    chat.scrollTop = chat.scrollHeight;
}

function analyze(message) {
    const text = message.toLowerCase();
    let score = 0;

    ["bank", "otp", "kyc", "password", "verify"].forEach(w => {
        if (text.includes(w)) score += 20;
    });

    if (text.includes("urgent") || text.includes("immediately")) score += 20;
    if (text.includes("http")) score += 20;

    score = Math.min(score, 100);

    let risk = "low";
let reply = "";
let voiceText = null;

if (text.includes("won") || text.includes("winner")) score += 20;
if (text.includes("prize") || text.includes("reward")) score += 20;
if (text.includes("congratulations")) score += 15;
if (text.includes("confirm your details") || text.includes("verify your details")) score += 25;
if (text.includes("free")) score += 10;
if (score >= 70) {
    risk = "high";
    reply = `⚠️ High Risk Detected!
This message has strong indicators of a scam.
Do NOT click links, share OTPs, or respond to it.`;

    voiceText = "Warning. This is a high risk scam message. Do not click any links.";
}
else if (score >= 30) {
    risk = "medium";
    reply = `⚠️ Suspicious Message Detected.
This message may be unsafe.
Verify the sender before taking any action.`;

    voiceText = "Caution. This message looks suspicious. Please verify the sender.";
}
else {
    risk = "low";
    reply = `✅ Message Looks Safe.
No major scam patterns detected.
Still remain cautious online.`;
}

if (score > 100) score = 100;

// Show chatbot reply
addMessage(reply, "bot", risk);

// Show threat score separately
addMessage(`Threat Score: ${score}`, "bot", risk);

// Speak only if needed
if (voiceText) {
    speak(voiceText);
}



}

function speak(text) {
    const enabled = document.getElementById("voiceToggle").checked;
    if (!enabled || !window.speechSynthesis) return;

    speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    const type = document.getElementById("voiceType").value;
    const botAvatar = document.getElementById("botAvatar");

    let voice = null;
    if (type === "female") {
        voice = voices.find(v =>
            v.name.includes("Zira") ||
            v.name.includes("Female") ||
            v.name.includes("Samantha")
        );
        utterance.pitch = 1.4;
    } else {
        utterance.pitch = 0.8;
    }

    utterance.voice = voice || voices[0];
    utterance.rate = 1;

    // 🔊 Start animation
    utterance.onstart = () => {
        botAvatar.classList.add("speaking");
    };

    // 🔇 Stop animation
    utterance.onend = () => {
        botAvatar.classList.remove("speaking");
    };

    speechSynthesis.speak(utterance);
}



form.addEventListener("submit", e => {
    e.preventDefault();
    const msg = input.value.trim();
    if (!msg) return;
    addMessage(msg, "user");
    analyze(msg);
    input.value = "";
});
