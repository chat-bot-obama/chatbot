import chat from "../../db/chat/chat.json" with { type: "json" };
import { normalizer } from "./normalize.js";

const NoAnswerFound = "I couldn't find a question that matched that, sorry! Could you try asking me something else?"
const minimumScore = 1;

const entries = chat.map((entry) => ({
    ...entry,
    keywords: entry.keywords.map(normalizer)
}));

function scorer(text, keywords) {
    let scores = 0;
    
    for (const keyword of keywords) {
        if (text.includes(` ${keyword} `)) {
            const wordCount  = keyword.split(" ").length;
            scores = scores + wordCount * 2 - 1;
        }
    }
    return scores;
}

export function answer(input) {
    const text = ` ${normalizer(input)} `;
    let bestmatch = null;
    let bestscore = 0;

    for (const entry of entries) {
        const score = scorer(text, entry.keywords);
        
        if (score > bestscore) {
            bestscore = score;
            bestmatch = entry;
        }
    }

    if (bestmatch){
        return{
            reply: bestmatch.message,
            sources: bestmatch.sources || [],
            image: bestmatch.image || null,
            imageAlt: bestmatch.imageAlt || null
        };
    }

    return {
        reply: NoAnswerFound,
        sources: []
    };
}