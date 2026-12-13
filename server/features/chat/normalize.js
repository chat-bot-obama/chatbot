export function normalizer(text) {
    return text.toLowerCase().replace(/[-‐‑‒–—]/g, " ").replace(/[^\w\s]/g, "").replace(/\s+/g, " ").trim();
}