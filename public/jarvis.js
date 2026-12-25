const API = "/api";

const messageInput = document.getElementById("message");
const sendButton = document.getElementById("send");
const voiceButton = document.getElementById("voice");

const responseBox = document.getElementById("response");
const conversation = document.getElementById("conversation");

const statusBox = document.getElementById("status");
const stateBox = document.getElementById("assistant-state");

let busy = false;

async function checkServer() {
    try {
        const response = await fetch(API + "/status");

        if (!response.ok) throw new Error();

        statusBox.textContent = "SYSTEM ONLINE";
        statusBox.style.color = "#45ffac";

        stateBox.textContent = "STANDBY";

    } catch (_) {
        statusBox.textContent = "SERVER OFFLINE";
        stateBox.textContent = "DISCONNECTED";
    }
}

function addMessage(text, sender) {
    const element = document.createElement("div");

    element.className = "message " + sender;

    element.textContent = text;

    conversation.appendChild(element);

    conversation.scrollTop = conversation.scrollHeight;
}

function speak(text) {
    if (!("speechSynthesis" in window)) return;

    speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);

    utterance.lang = "en-GB";
    utterance.rate = 0.95;
    utterance.pitch = 0.9;

    speechSynthesis.speak(utterance);
}

async function sendMessage() {
    if (busy) return;

    const message = messageInput.value.trim();

    if (!message) return;

    busy = true;

    addMessage(message, "user");

    messageInput.value = "";

    stateBox.textContent = "PROCESSING";

    try {
        const response = await fetch(API + "/chat", {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                message
            })
        });

        if (!response.ok) {
            throw new Error("Server response failed");
        }

        const data = await response.json();

        responseBox.textContent = data.answer;

        addMessage(data.answer, "assistant");

        if (data.research) {
            showResearch(data.research);
        }

        speak(data.answer);

        stateBox.textContent = "STANDBY";

    } catch (error) {
        responseBox.textContent =
            "I'm having trouble connecting to my server, sir.";

        addMessage(
            "Connection error. Please check the server.",
            "assistant"
        );

        stateBox.textContent = "CONNECTION ERROR";

    } finally {
        busy = false;
    }
}

function showResearch(data) {
    if (!data.results) return;

    data.results.forEach(result => {
        const element = document.createElement("div");

        element.className = "message assistant";

        const title = document.createElement("strong");
        title.textContent = result.title;

        const source = document.createElement("p");
        source.textContent = result.source || "External source";

        element.appendChild(title);
        element.appendChild(source);

        if (result.url) {
            const link = document.createElement("a");

            link.href = result.url;
            link.textContent = "Open source";
            link.target = "_blank";
            link.rel = "noopener noreferrer";

            element.appendChild(link);
        }

        conversation.appendChild(element);
    });

    const youtube = document.createElement("a");

    youtube.href = data.youtube;
    youtube.textContent = "Explore related YouTube videos";
    youtube.target = "_blank";
    youtube.rel = "noopener noreferrer";

    const container = document.createElement("div");
    container.className = "message assistant";

    container.appendChild(youtube);

    conversation.appendChild(container);
}

sendButton.addEventListener("click", sendMessage);

messageInput.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        sendMessage();
    }
});

const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

if (SpeechRecognition) {
    const recognition = new SpeechRecognition();

    recognition.lang = "en-GB";
    recognition.continuous = false;
    recognition.interimResults = false;

    voiceButton.addEventListener("click", () => {
        try {
            recognition.start();
            stateBox.textContent = "LISTENING";
        } catch (_) {
            stateBox.textContent = "VOICE BUSY";
        }
    });

    recognition.onresult = event => {
        messageInput.value =
            event.results[0][0].transcript;

        sendMessage();
    };

    recognition.onerror = () => {
        stateBox.textContent = "VOICE ERROR";
    };

    recognition.onend = () => {
        if (stateBox.textContent === "LISTENING") {
            stateBox.textContent = "STANDBY";
        }
    };

} else {
    voiceButton.disabled = true;
    voiceButton.textContent = "N/A";
}

checkServer();
