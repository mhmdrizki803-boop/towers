/**
 * pollinations-client.js — Towers floor shifts on Pollinations (BYOP).
 *
 * Each floor is a persona prompt. The visitor's scoped BYOP key calls the model
 * directly, so no `account:keys` permission is needed and no agent is created
 * from the visitor's key.
 */
(function (root) {
    const CHAT_URL = "https://gen.pollinations.ai/v1/chat/completions";
    const CHAT_MODEL = "deepseek/deepseek-v4-flash";

    function authHeaders(apiKey) {
        if (!apiKey) throw new Error("Not connected — approve a key with the Pollinations Connect button first");
        return { "Content-Type": "application/json", Authorization: "Bearer " + apiKey };
    }

    async function postChat(body, apiKey) {
        const res = await fetch(CHAT_URL, {
            method: "POST",
            headers: authHeaders(apiKey),
            body: JSON.stringify(body),
        });
        if (!res.ok) {
            let detail = "";
            try { detail = (await res.json()).error?.message || ""; } catch (_e) {}
            throw new Error("Pollinations error " + res.status + (detail ? " — " + detail : ""));
        }
        const data = await res.json();
        return (data.choices?.[0]?.message?.content || "").trim();
    }

    root.PolliClient = {
        /** Run one floor's shift: a direct model call with the floor's persona. */
        async runFloor({ apiKey, systemPrompt, prompt, maxTokens = 240, model = CHAT_MODEL }) {
            return postChat({
                model,
                messages: [
                    { role: "system", content: systemPrompt },
                    { role: "user", content: prompt },
                ],
                max_tokens: maxTokens,
            }, apiKey);
        },

        async chatCompletion(prompt, { apiKey, model = CHAT_MODEL, maxTokens = 200 } = {}) {
            return postChat({
                model,
                messages: [{ role: "user", content: prompt }],
                max_tokens: maxTokens,
            }, apiKey);
        },
    };

    if (typeof module === "object" && module.exports) module.exports = root.PolliClient;
})(typeof self !== "undefined" ? self : globalThis);
