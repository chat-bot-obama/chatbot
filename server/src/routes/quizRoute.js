import express from "express";
import { getQuiz, checkAnswer } from "../controllers/quizController.js";

const router = express.Router();
router.get("/", getQuiz);
router.post("/answer", checkAnswer);
export default router;
