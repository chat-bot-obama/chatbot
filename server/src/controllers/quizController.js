import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename)
const quizPath = path.join(__dirname, "../../db/quiz/quiz.json")

export const getQuiz = (req, res) =>{
    try{
        const quiz = JSON.parse(fs.readFileSync(quizPath, "utf-8"));
        const questions = quiz.map((question) => ({
            id: question.id,
            question: question.question,
            options: question.options
        }));
        res.json(questions);
    } catch (error) {
        console.error("Error loading quiz:", error);
        res.status(500).json({
            error: "Unable to load quiz questions."
        });
    }
}

export const checkAnswer = (req, res) => {
    try{
        const { questionId, answer} = req.body;
        const quiz = JSON.parse(fs.readFileSync(quizPath, "utf-8"));
        const question = quiz.find((q) => q.id === String(questionId));

        if (!question) {
            return res.status(404).json ({
                error: "question not found."
            });
        }
        const correct = answer === question.correctAnswer;
        res.json({
            correct: correct,
            correctAnswer: question.correctAnswer,
        explanation: question.explanation
    });

    }catch (error){
        console.error("error checking answer:", error);
        res.status(500).json({
            error:"Unable to check answer."
        });
    }
};