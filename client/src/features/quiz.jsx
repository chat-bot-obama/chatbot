
import { useState, useEffect } from "react";
import "./quiz.css";

export default function QuizBot() {

    const [questions, setQuestions] = useState([]);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Store results for each question
    const [resultsByQuestion, setResultsByQuestion] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Fetch questions from backend
    useEffect(() => {
        const fetchQuestions = async () => {
            try {
                const response = await fetch("/api/quiz");

                if (!response.ok) {
                    throw new Error("Failed to fetch quiz questions.");
                }

                const data = await response.json();
                setQuestions(data);

            } catch (error) {
                setError(error.message);
            } finally {
                setLoading(false);
            }
        };

        fetchQuestions();
    }, []);

    // Get current question and its saved result
    const currentQuestion = questions[currentQuestionIndex];

    const result = currentQuestion
        ? resultsByQuestion[currentQuestion.id]
        : null;

    // Calculate score from saved results
    const score = Object.values(resultsByQuestion)
        .filter(result => result.correct).length;

    // Submit selected answer to backend
    const submitAnswer = async (answer) => {

        if (result || isSubmitting) return;

        setIsSubmitting(true);
        setError("");

        try {
            const response = await fetch("/api/quiz/answer", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    questionId: currentQuestion.id,
                    answer: answer
                })
            });

            if (!response.ok) {
                throw new Error("Failed to check answer.");
            }

            const data = await response.json();

            setResultsByQuestion(previousResults => ({
                ...previousResults,
                [currentQuestion.id]: {
                    ...data,
                    selectedAnswer: answer
                }
            }));

        } catch (error) {
            setError(error.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    // Move to next question
    const nextQuestion = () => {
        if (currentQuestionIndex < questions.length - 1) {
            setCurrentQuestionIndex(previousIndex => previousIndex + 1);
            setError("");
        } else if (currentQuestionIndex === questions.length - 1 && result) {
            setCurrentQuestionIndex(questions.length);
        }
    };

    // Move to previous question
    const previousQuestion = () => {
        if (currentQuestionIndex > 0) {
            setCurrentQuestionIndex(previousIndex => previousIndex - 1);
            setError("");
        }
    };

    // Restart the quiz
    const restartQuiz = () => {
        setCurrentQuestionIndex(0);
        setResultsByQuestion({});
        setError("");
        setIsSubmitting(false);
    };

    // Loading state
    if (loading) {
        return <p>Loading quiz...</p>;
    }

    // Error state
    if (error && questions.length === 0) {
        return <p>{error}</p>;
    }

    // Empty quiz state
    if (questions.length === 0) {
        return <p>No quiz questions available.</p>;
    }

    // Quiz completion screen
    if (currentQuestionIndex >= questions.length) {
        return (
            <main className="quiz-page">

                <header className="quiz-header">
                    <div>
                        <p className="quiz-eyebrow">PRESIDENTIAL KNOWLEDGE TEST</p>
                        <h1>Quiz Complete!</h1>
                        <p>You have completed all the questions.</p>
                    </div>

                    <div className="quiz-score">
                        <span>FINAL SCORE</span>
                        <strong>{score} / {questions.length}</strong>
                    </div>
                </header>

                <section className="quiz-card quiz-results">

                    <h2>Your final score</h2>

                    <p>
                        You scored {score} out of {questions.length}.
                    </p>

                    <p>
                        {score === questions.length
                            ? "Perfect score! Excellent work!"
                            : "Thanks for completing the quiz!"}
                    </p>

                    <button
                        className="restart-button"
                        onClick={restartQuiz}
                    >
                        Restart Quiz
                    </button>

                </section>

            </main>
        );
    }

    return (
        <main className="quiz-page">

            {/* Quiz heading */}
            <header className="quiz-header">
                <div>
                    <p className="quiz-eyebrow">PRESIDENTIAL KNOWLEDGE TEST</p>
                    <h1>How well do you know Obama?</h1>
                    <p>Test your knowledge of Barack Obama's life and presidency.</p>
                </div>

                <div className="quiz-score">
                    <span>SCORE</span>
                    <strong>{score} / {questions.length}</strong>
                </div>
            </header>

            {/* Progress */}
            <div className="quiz-progress-info">
                <span>QUESTION {currentQuestionIndex + 1}</span>
                <span>OF {questions.length}</span>
            </div>

            <div className="quiz-progress">
                <div
                    className="quiz-progress-fill"
                    style={{
                        width: `${((currentQuestionIndex + 1) / questions.length) * 100}%`
                    }}
                />
            </div>

            {/* Main quiz card */}
            <section className="quiz-card">

                {/* Obama profile panel */}
                <aside className="quiz-profile">
                    <img
                        src="/images/obama.jpg"
                        alt="Official portrait of Barack Obama"
                    />

                    <div className="quiz-profile-info">
                        <span>44TH PRESIDENT</span>
                        <h2>Barack Hussein Obama II</h2>
                        <p>President of the United States</p>
                        <p>2009 — 2017</p>
                    </div>
                </aside>

                {/* Question panel */}
                <div className="quiz-content">

                    <span className="question-label">
                        QUESTION {currentQuestionIndex + 1}
                    </span>

                    <h2>{currentQuestion.question}</h2>

                    <div className="quiz-options">

                        {currentQuestion.options.map((option, index) => {

                            const isCorrect = result && option === result.correctAnswer;
                            const isSelected = result && option === result.selectedAnswer;

                            let optionClass = "";

                            if (isCorrect) {
                                optionClass = "correct-answer";
                            } else if (isSelected && !result.correct) {
                                optionClass = "incorrect-answer";
                            }

                            return (
                                <button
                                    key={index}
                                    className={optionClass}
                                    onClick={() => submitAnswer(option)}
                                    disabled={Boolean(result) || isSubmitting}
                                >
                                    <span className="option-letter">
                                        {String.fromCharCode(65 + index)}
                                    </span>

                                    <span>{option}</span>
                                </button>
                            );
                        })}

                    </div>

                    {/* Answer feedback */}
                    {result && (
                        <div className="quiz-feedback">

                            <h3>
                                {result.correct ? "Correct!" : "Incorrect!"}
                            </h3>

                            {!result.correct && (
                                <p>
                                    Correct answer: {result.correctAnswer}
                                </p>
                            )}

                            <p>{result.explanation}</p>

                        </div>
                    )}

                    {error && <p className="quiz-error">{error}</p>}

                    {/* Navigation */}
                    <div className="quiz-navigation">

                        <button
                            onClick={previousQuestion}
                            disabled={currentQuestionIndex === 0}
                        >
                            Previous
                        </button>

                        <button
                            onClick={nextQuestion}
                            disabled={!result}
                        >
                            {currentQuestionIndex === questions.length - 1
                                ? "Finish Quiz"
                                : "Next Question"}
                        </button>

                    </div>

                </div>

            </section>

        </main>
    );
}
