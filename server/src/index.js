import express from "express";
import chat from "../db/chat/chat.json" with { type:"json" };
import { answer } from "../features/chat/score_matcher.js";

const app = express();
app.use(express.json());

app.get("/api/chat/intro", (req, res) => {
    res.sendFile('intro.json', { root: "db/chat"});
});

app.post("/api/chat", (req, res) => {
    res.json({ reply: answer(req.body.message)});
})

app.listen(3001);