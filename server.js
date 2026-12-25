const express = require("express");
const cors = require("cors");
const path = require("path");

const brain = require("./brain");
const memory = require("./memory");
const research = require("./research");

const app = express();

app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.use(express.static(path.join(__dirname, "public")));

app.get("/api/status", (req, res) => {
    res.json({
        status: "online",
        assistant: "JARVIS",
        version: "2.0",
        systems: {
            brain: "online",
            memory: "online",
            research: "online"
        }
    });
});

app.post("/api/chat", async (req, res) => {
    try {
        const { message } = req.body;

        if (!message || typeof message !== "string") {
            return res.status(400).json({
                error: "Message required"
            });
        }

        if (message.length > 5000) {
            return res.status(400).json({
                error: "Message too long"
            });
        }

        const result = await brain.process(message, {
            memory,
            research
        });

        res.json(result);

    } catch (error) {
        console.error("Brain error:", error);

        res.status(500).json({
            error: "JARVIS encountered an internal error."
        });
    }
});

app.get("/api/memory", (req, res) => {
    res.json(memory.getAll());
});

app.post("/api/memory", (req, res) => {
    const { key, value } = req.body;

    if (
        typeof key !== "string" ||
        typeof value !== "string" ||
        key.length > 100 ||
        value.length > 1000
    ) {
        return res.status(400).json({
            error: "Invalid memory"
        });
    }

    memory.save(key, value);

    res.json({
        success: true,
        message: "Memory saved."
    });
});

app.delete("/api/memory/:key", (req, res) => {
    memory.remove(req.params.key);

    res.json({
        success: true
    });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
    console.log(`JARVIS server running on port ${PORT}`);
});
