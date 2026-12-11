import { useState, useEffect } from "react";

export default function ChatBot() {
    const [messages, setMessages] = useState([]);
    const [intro, setIntro] = useState([]);
    const [userInput, setUserInput] = useState("");
    const [advance, setAdvance] = useState(1);

    useEffect(() => {
     fetch("/api/chat/intro")
            .then((res) => res.json())
            .then((data) => {
            setIntro(data);
            setMessages([{ from: "bot", text: data[0].message }]);
        });
    }, []);

    function handleAdvance() {
        if (advance < intro.length) {
            setMessages((i) => [...i, {from: "bot", text: intro[advance].message }]);
            setAdvance(advance + 1);
        }
    }
    
    function handleSend() {
        const text = userInput.trim();
        if (!text) return;

        setMessages((i) => [...i, { from: "user", text: userInput}]);

        fetch("/api/chat", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({ message: userInput })
        })
            .then((res) => res.json())
            .then((data) => {
                setMessages((i) => [...i, { from: "bot", text: data.reply }]);
            });

        setUserInput("");
    }

    return (
        <>
            <div>
                {messages.map((msg, i) => (
                    <p key={i}>
                        <strong>{msg.from === "bot" ? "Obama" : "you"}:</strong>{" "}{msg.text}
                    </p>
                ))}
            </div>
            <button onClick={handleAdvance}>Next</button>

            <br/>
                <input
                    value = { userInput }
                    onChange = {(e) => setUserInput(e.target.value)}
                />
            <button onClick={handleSend}>Send</button>
        </>
    );
}