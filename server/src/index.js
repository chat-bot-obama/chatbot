import express from "express";
import cors from "cors";
import {fileURLToPath} from "node:url"
import chat from "../db/chat/chat.json" with { type:"json" };
import { answer } from "../features/chat/score_matcher.js";
import quizRoute from "./routes/quizRoute.js";

const app = express();
app.use(cors());
app.use(express.json());
app.use("/api/quiz", quizRoute);

app.get("/api/chat/intro", (req, res) => {
    const introPath = fileURLToPath(
        new URL("../db/chat/intro.json", import.meta.url)
    );

    res.sendFile(introPath)
});

app.post("/api/chat", (req, res) => {
    const message = req.body.message;

    if (typeof message != "string" || !message.trim()) {
        return res.status(400).json({ error: "Input must be a non empty string."});
    }

    const result = answer(message);
    res.json(result);
})

app.listen(3001);
