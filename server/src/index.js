import express from "express";
import cors from "cors";
import chat from "../db/chat/chat.json" with { type:"json" };
import { answer } from "../features/chat/score_matcher.js";

const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/chat/intro", (req, res) => {
    res.sendFile('intro.json', { root: "db/chat"});
});

app.post("/api/chat", (req, res) => {
    const message = req.body.message;

    if (typeof message != "string" || !message.trim()) {
        return res.status(400).json({ error: "Input must be a non empty string."});
    }

    res.json({ reply: answer(message)});
})

app.listen(3001);