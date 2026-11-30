import { serve } from "@hono/node-server";
import { Hono } from "hono";
// src/main.ts
const app = new Hono();
const geminiOpenAiBase = "https://generativelanguage.googleapis.com/v1beta/openai";
const localOpenAiBase = process.env.LOCAL_LLM_URL || "http://127.0.0.1:1234/v1";
const localFallbackModel = process.env.LOCAL_MODEL || "qwen/qwen3-8b";
const proxySecrect = process.env.PROXY_SECRET;
const FALLBACK_STATUSES = /* @__PURE__ */ new Set([
	402,
	403,
	429,
	500,
	502,
	503,
	504
]);
app.use("*", async (c, next) => {
	if (proxySecrect && c.req.header("x-proxy-auth") !== proxySecrect) return c.json({ error: { message: "Unauthorized proxy access" } }, 401);
	await next();
});
async function forwardOpenAIRequest(targetBaseUrl, subPath, method, rawBody, apiKey, overrideModel, timeoutMs = 45e3) {
	let bodyToSend = void 0;
	if (!["GET", "HEAD"].includes(method) && rawBody) {
		if (overrideModel) {
			const parsed = JSON.parse(rawBody);
			parsed.model = overrideModel;
			bodyToSend = JSON.stringify(parsed);
		} else bodyToSend = rawBody;
	}
	const headers = { "Content-Type": "application/json" };
	if (apiKey) headers["Authorization"] = apiKey.startsWith("Bearer ") ? apiKey : `Bearer ${apiKey}`;
	const upstream = await fetch(`${targetBaseUrl}${subPath}`, {
		method,
		headers,
		body: bodyToSend,
		signal: AbortSignal.timeout(timeoutMs)
	});
	const responseHeaders = new Headers();
	const contentType = upstream.headers.get("Content-Type");
	if (contentType) responseHeaders.set("Content-Type", contentType);
	if (contentType?.includes("text/event-stream")) responseHeaders.set("Cache-Control", "no-cache");
	return new Response(upstream.body, {
		status: upstream.status,
		headers: responseHeaders
	});
}
app.all("/gemini/v1/*", async (c) => {
	const subPath = c.req.path.replace(/^\/gemini\/v1/, "") || "/";
	const rawBody = await c.req.text();
	const authHeader = c.req.header("Authorization");
	try {
		const geminiRes = await forwardOpenAIRequest(geminiOpenAiBase, subPath, c.req.method, rawBody, authHeader, void 0);
		if (geminiRes.ok || !FALLBACK_STATUSES.has(geminiRes.status)) return geminiRes;
		console.warn(`[Fallback] Gemini returned HTTP ${geminiRes.status}. Switching to local LLM (${localFallbackModel})...`);
	} catch (err) {
		console.warn(`[Fallback] Gemini request failed/timed out. Switching to local LLM (${localFallbackModel})...`, err);
	}
	try {
		return await forwardOpenAIRequest(localOpenAiBase, subPath, c.req.method, rawBody, "local-key", localFallbackModel);
	} catch (localErr) {
		return c.json({ error: { message: "Both Gemini and local LLM are unreachable." } }, 502);
	}
});
app.all("/local/v1/*", async (c) => {
	const subPath = c.req.path.replace(/^\/local\/v1/, "") || "/";
	const rawBody = await c.req.text();
	let requestedModel;
	if (rawBody) try {
		requestedModel = JSON.parse(rawBody).model || localFallbackModel;
	} catch {
		return c.json({ error: { message: "Invalid JSON payload" } }, 400);
	}
	try {
		return await forwardOpenAIRequest(localOpenAiBase, subPath, c.req.method, rawBody, "local-key", requestedModel);
	} catch (err) {
		return c.json({ error: { message: "Local LLM is unreachable." } }, 502);
	}
});
serve({
	fetch: app.fetch,
	port: 3e3
}, (info) => {
	console.clear();
	console.log(`llm-bridge running on http://localhost:${info.port}`);
	console.log("-> Gemini API (openai compatible): /gemini/v1");
	console.log("-> Local API: /local/v1");
});
export {};
