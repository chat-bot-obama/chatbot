import { Link } from "react-router-dom";

export default function About() {
    return (
        <article className="about">
            <p className="eyebrow">About this project</p>
            <h1 className="hero-title">Chat with Obama</h1>

            <p className="hero-text">
                A scripted chatbot that answers questions about the life and presidency of
                Barack Obama, built by Group 31 for the Software Engineering group assignment
                at Bournemouth University.
            </p>

            <section>
                <h2>How it works</h2>
                <ol>
                    <li>You introduce yourself, then type a question or pick one of the suggested questions.</li>
                    <li>The React front end sends your question to our Express back end.</li>
                    <li>
                        The back end cleans up the text and scores it against the keywords for every
                        answer in our JSON file, then sends back the best match with its sources.
                    </li>
                    <li>If nothing matches well enough, Obama asks you to try a different question.</li>
                </ol>
            </section>

            <section>
                <h2>What you can do</h2>
                <ul>
                    <li><Link to="/">Chat</Link> with Obama by typing or choosing a topic.</li>
                    <li>Click a year on the timeline to ask about a key moment.</li>
                    <li>Test yourself with the <Link to="/quiz">quiz</Link>.</li>
                </ul>
            </section>

            <section>
                <h2>Where the answers come from</h2>
                <p>
                    Every answer is written by our team and links to the sources it is based on,
                    such as the Barack Obama Presidential Library, the Miller Center and the U.S.
                    House of Representatives archives.
                </p>
            </section>

            <div className="about-note">
                <p>
                    This is a student project. It is not affiliated with Barack Obama or the Obama
                    Foundation, and the answers are scripted, not written by him.
                </p>
            </div>
        </article>
    );
}
