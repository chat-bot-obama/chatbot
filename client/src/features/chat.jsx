import { useState, useEffect, useRef, useImperativeHandle } from "react";
import conversation from "../data/conversation.json";
import "./chat.css";

// Shown if the intro can't be loaded from the backend
const fallbackIntro = [
    { id: 0, message: "Hello, my name is Barack Obama. What's your name?" },
    { id: 1, message: "Nice to meet you, {name}! What would you like to talk about?" }
];

const serverError = "Sorry, I can't reach the server right now. Please try again in a moment.";
const typingDelay = 450; // ms, so replies don't appear instantly
const maxNameLength = 40;
const maxMessageLength = 300;

// Fills in {name} placeholders used in intro.json
function personalise(text, name) {
    return text.replaceAll("{name}", name);
}

export default function ChatBot({ ref }) {
    const [intro, setIntro] = useState(fallbackIntro);
    const [messages, setMessages] = useState([]);
    const [userInput, setUserInput] = useState("");
    const [userName, setUserName] = useState("");
    const [isTyping, setIsTyping] = useState(false);
    const [activeTopic, setActiveTopic] = useState(conversation.topics[0].id);
    const [asked, setAsked] = useState([]);

    const inputRef = useRef(null);
    const listRef = useRef(null);
    const pendingQuestion = useRef(null); // question picked before the user gave their name
    const session = useRef(0); // bumped on Restart so late replies from the old chat are dropped

    // Load the intro messages from the backend
    useEffect(() => {
        fetch("/api/chat/intro")
            .then((res) => {
                if (!res.ok) throw new Error("Intro not found");
                return res.json();
            })
            .then((data) => {
                const loaded = Array.isArray(data) && data.length > 0 ? data : fallbackIntro;
                setIntro(loaded);
                setMessages([{ from: "bot", text: loaded[0].message }]);
            })
            .catch(() => {
                setMessages([{ from: "bot", text: fallbackIntro[0].message }]);
            });
    }, []);

    // Keep the newest message in view
    function scrollToBottom() {
        const list = listRef.current;
        if (list) list.scrollTo({ top: list.scrollHeight, behavior: "smooth" });
    }

    useEffect(scrollToBottom, [messages, isTyping]);

    // Lets the home page (timeline, Start chatting button) talk to the chat
    useImperativeHandle(ref, () => ({
        ask: (question) => {
            if (!userName) {
                // Ask for their name first, then answer this question straight after
                pendingQuestion.current = question;
                inputRef.current?.focus();
                return;
            }
            sendMessage(question);
        },
        focus: () => inputRef.current?.focus()
    }));

    const topic = conversation.topics.find((t) => t.id === activeTopic);

    // Suggested follow-ups: questions from the chosen topic that haven't been asked yet
    const suggestions = userName
        ? topic.questions.filter((q) => !asked.includes(q)).slice(0, 2)
        : [];

    function addMessages(...newMessages) {
        setMessages((previous) => [...previous, ...newMessages]);
    }

    function handleName(text) {
        const name = text.slice(0, maxNameLength);
        setUserName(name);

        const rest = intro.slice(1).map((item) => ({
            from: "bot",
            text: personalise(item.message, name)
        }));

        addMessages({ from: "user", text: name });
        setIsTyping(true);
        const current = session.current;
        setTimeout(() => {
            if (current !== session.current) return;
            addMessages(...rest);
            setIsTyping(false);

            if (pendingQuestion.current) {
                const question = pendingQuestion.current;
                pendingQuestion.current = null;
                askQuestion(question);
            }
        }, typingDelay);
    }

    function sendMessage(rawText) {
        const text = rawText.trim().slice(0, maxMessageLength);
        if (!text || isTyping) return;

        setUserInput("");

        // The first thing the user types is their name
        if (!userName) {
            handleName(text);
            return;
        }

        askQuestion(text);
    }

    // Sends a question to the Express backend, which matches it against chat.json
    function askQuestion(text) {
        setAsked((previous) => [...previous, text]);
        addMessages({ from: "user", text });
        setIsTyping(true);

        const started = Date.now();
        const current = session.current;

        fetch("/api/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ message: text })
        })
            .then((res) => {
                if (!res.ok) throw new Error("Request failed");
                return res.json();
            })
            .then((data) => ({
                from: "bot",
                text: data.reply,
                sources: data.sources || [],
                image: data.image || null,
                imageAlt: data.imageAlt || data.alt || ""
            }))
            .catch(() => ({ from: "bot", text: serverError, isError: true }))
            .then((reply) => {
                const wait = Math.max(0, typingDelay - (Date.now() - started));
                setTimeout(() => {
                    if (current !== session.current) return;
                    addMessages(reply);
                    setIsTyping(false);
                }, wait);
            });
    }

    function handleSubmit(event) {
        event.preventDefault();
        sendMessage(userInput);
    }

    function handleTopic(topicId) {
        setActiveTopic(topicId);
        inputRef.current?.focus();
    }

    function restart() {
        pendingQuestion.current = null;
        session.current += 1;
        setMessages([{ from: "bot", text: intro[0].message }]);
        setUserName("");
        setUserInput("");
        setAsked([]);
        setIsTyping(false);
        setActiveTopic(conversation.topics[0].id);
        inputRef.current?.focus();
    }

    const lastBotIndex = messages.findLastIndex((m) => m.from === "bot");

    return (
        <section className="chat-card" aria-label="Chat with Barack Obama">

            <header className="chat-header">
                <figure className="chat-photo">
                    <img src="/images/obama.jpg" alt="Official portrait of Barack Obama" />
                    <figcaption>No. 44</figcaption>
                </figure>
                <div className="chat-header-text">
                    <h2>Barack Obama</h2>
                    <p>Scripted conversation · not the real Barack Obama</p>
                </div>
                <button type="button" className="button button-ghost" onClick={restart}>
                    Restart
                </button>
            </header>

            <div className="chat-messages" ref={listRef} role="log" aria-live="polite">
                {messages.map((msg, i) => (
                    <div key={i} className={`chat-row chat-row-${msg.from}`}>
                        {msg.from === "bot" && <span className="chat-label">Obama</span>}

                        <div className={`bubble bubble-${msg.from}${msg.isError ? " bubble-error" : ""}`}>
                            <p>{msg.text}</p>

                            {msg.image && (
                                <img
                                    className="bubble-image"
                                    src={msg.image}
                                    alt={msg.imageAlt || "Photo related to Obama's answer"}
                                    onLoad={scrollToBottom}
                                />
                            )}

                            {msg.sources?.length > 0 && (
                                <p className="bubble-sources">
                                    <span>Sources: </span>
                                    {msg.sources.map((source, index) => (
                                        <span key={index}>
                                            <a href={source.url} target="_blank" rel="noopener noreferrer">
                                                {source.title}
                                            </a>
                                            {index < msg.sources.length - 1 && " · "}
                                        </span>
                                    ))}
                                </p>
                            )}
                        </div>

                        {i === lastBotIndex && !isTyping && suggestions.length > 0 && (
                            <div className="suggestions">
                                {suggestions.map((q) => (
                                    <button
                                        key={q}
                                        type="button"
                                        className="suggestion"
                                        onClick={() => sendMessage(q)}
                                    >
                                        {q} <span aria-hidden="true">→</span>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                ))}

                {isTyping && (
                    <div className="chat-row chat-row-bot">
                        <span className="chat-label">Obama</span>
                        <div className="bubble bubble-bot bubble-typing" aria-label="Obama is typing">
                            <span /><span /><span />
                        </div>
                    </div>
                )}
            </div>

            <div className="chat-controls">
                {userName && (
                    <>
                        <p className="chat-controls-label" id="topic-label">Choose a topic</p>
                        <div className="topics" role="group" aria-labelledby="topic-label">
                            {conversation.topics.map((t) => (
                                <button
                                    key={t.id}
                                    type="button"
                                    className={`topic${t.id === activeTopic ? " topic-active" : ""}`}
                                    aria-pressed={t.id === activeTopic}
                                    onClick={() => handleTopic(t.id)}
                                >
                                    {t.label}
                                </button>
                            ))}
                        </div>
                    </>
                )}

                <form className="chat-form" onSubmit={handleSubmit}>
                    <label htmlFor="chat-input" className="visually-hidden">
                        {userName ? "Your question for Obama" : "Your name"}
                    </label>
                    <input
                        id="chat-input"
                        ref={inputRef}
                        value={userInput}
                        onChange={(e) => setUserInput(e.target.value)}
                        placeholder={userName ? "Type your question for Obama…" : "Type your name…"}
                        maxLength={userName ? maxMessageLength : maxNameLength}
                        autoComplete="off"
                    />
                    <button
                        type="submit"
                        className="button button-red"
                        disabled={!userInput.trim() || isTyping}
                    >
                        {userName ? "Ask" : "Send"}
                    </button>
                </form>
            </div>

        </section>
    );
}
