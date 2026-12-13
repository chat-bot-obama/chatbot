import { useState, useEffect } from "react";

export default function ChatBot() {
    const [messages, setMessages] = useState([]);
    const [intro, setIntro] = useState([]);
    const [userInput, setUserInput] = useState("");
    const [advance, setAdvance] = useState(1);
    const [userName, SetUserName] = useState("");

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

        //Used to input username
        if (!userName) {
            SetUserName(text);
            setMessages((i) =>[...i, {from: "user", text: text}, {from: "bot", text: intro[advance].message}]);
            setAdvance(advance + 1);
            setUserInput("");
            return;
        }


        setMessages((i) => [...i, { from: "user", text: userInput}]);

        fetch("/api/chat", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({ message: userInput })
        })
            .then((res) => res.json())
            .then((data) => {
                setMessages((i) => [...i, { from: "bot", text: data.reply, sources: data.sources || [], image: data.image }]);
            });

        setUserInput("");
    }

    return (
        <>
            <div>
                {messages.map((msg, i) => (
                    <p key={i}>
                        <strong>{msg.from === "bot" ? "Obama" : "you"}:</strong>{" "}{msg.text}
                        {msg.from === "bot" && msg.image && (
                            <>
                                <br />
                                <img src={msg.image} alt="" style={{ maxWidth: "300px" }} />
                            </>
                        )}
                        {msg.from === "bot" && msg.sources?.length > 0 && (
                            <>
                                <br />
                                <strong>Sources:</strong>{" "}
                                {msg.sources.map((source, index) => (
                                    <span key={index}>
                                        <a href={source.url} target="_blank" rel="noopener noreferrer">
                                            {source.title}
                                        </a>
                                        {index < msg.sources.length - 1 && " | "}
                                    </span>
                                ))}
                            </>
                        )}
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