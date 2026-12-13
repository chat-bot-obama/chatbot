import { useRef } from "react";
import { Link } from "react-router-dom";
import ChatBot from "./chat";
import conversation from "../data/conversation.json";

export default function Home() {
    const chat = useRef(null);

    function startChatting() {
        chat.current?.focus();
    }

    return (
        <div className="home">

            <section className="hero" aria-labelledby="hero-title">
                <p className="eyebrow">The 44th President of the United States</p>
                <h1 className="hero-title" id="hero-title">
                    A conversation<br />with <em>Barack Obama.</em>
                </h1>
                <p className="hero-text">
                    Ask about his childhood in Hawaii and Indonesia, his time at Columbia and
                    Harvard, his eight years in the White House and what came after. Pick a
                    topic, or type your own question.
                </p>

                <div className="hero-actions">
                    <button type="button" className="button button-navy" onClick={startChatting}>
                        Start chatting
                    </button>
                    <Link to="/quiz" className="button button-link">
                        or try the quiz →
                    </Link>
                </div>

                <section className="timeline" aria-labelledby="timeline-title">
                    <h2 id="timeline-title">Key moments</h2>
                    <p>Click a year to ask him about it</p>

                    <ol className="timeline-list">
                        {conversation.timeline.map((item) => (
                            <li
                                key={item.year}
                                className={`timeline-item${item.highlight ? " timeline-highlight" : ""}`}
                            >
                                <button
                                    type="button"
                                    onClick={() => chat.current?.ask(item.question)}
                                    aria-label={`${item.year}: ${item.label}. Ask: ${item.question}`}
                                >
                                    <span className="timeline-year">{item.year}</span>
                                    <span className="timeline-dot" aria-hidden="true" />
                                    <span className="timeline-label">{item.label}</span>
                                </button>
                            </li>
                        ))}
                    </ol>
                </section>
            </section>

            <ChatBot ref={chat} />

        </div>
    );
}
