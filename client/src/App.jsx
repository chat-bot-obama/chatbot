import { Routes, Route, Link, Navigate } from "react-router-dom";
import ChatBot from "./features/chat";
import QuizBot from "./features/quiz";

export default function App() {
    return (
        <div style={{ maxWidth: 600, margin: "0 auto", padding: 16, fontFamily: "sans-serif" }}>
            <nav style={{ display: "flex", gap: 12, marginBottom: 16 }}>
                <Link to="/chat">Chat</Link>
                <Link to="/quiz">Quiz</Link>
            </nav>

            <Routes>
                <Route path="/" element={<Navigate to="/chat" replace />} />
                <Route path="/chat" element={<ChatBot />} />
                <Route path="/quiz" element={<QuizBot />} />
            </Routes>
        </div>
    );
}