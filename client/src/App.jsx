import { Routes, Route, Navigate, Link, NavLink } from "react-router-dom";
import Home from "./features/home";
import QuizBot from "./features/quiz";
import About from "./features/about";

function NotFound() {
    return (
        <div className="not-found">
            <h1 className="hero-title">Page not found</h1>
            <p>That page doesn't exist.</p>
            <Link to="/" className="button button-navy">Back to the chat</Link>
        </div>
    );
}

export default function App() {
    return (
        <>
            <a href="#main" className="skip-link">Skip to content</a>

            <header className="site-header">
                <nav className="site-nav" aria-label="Main">
                    <div className="site-nav-inner">
                        <Link to="/" className="site-logo">Chat with Obama</Link>
                        <div className="site-links">
                            <NavLink to="/" end>Chat</NavLink>
                            <NavLink to="/quiz">Quiz</NavLink>
                            <NavLink to="/about">About</NavLink>
                        </div>
                    </div>
                </nav>
            </header>

            <main id="main" className="site-main">
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/chat" element={<Navigate to="/" replace />} />
                    <Route path="/quiz" element={<QuizBot />} />
                    <Route path="/about" element={<About />} />
                    <Route path="*" element={<NotFound />} />
                </Routes>
            </main>

            <footer className="site-footer">
                <div className="site-footer-inner">
                    <span>Group 31 · Software Engineering · Bournemouth University</span>
                    <span>Not affiliated with Barack Obama or the Obama Foundation</span>
                </div>
            </footer>
        </>
    );
}
