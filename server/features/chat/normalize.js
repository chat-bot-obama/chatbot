export function normalizer(text) {
    return text.toLowerCase().replace(/[^\w\s]/g, "").trim();
}