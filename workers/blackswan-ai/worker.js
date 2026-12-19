const ALLOWED_ORIGINS = new Set([
  "https://blackswantutorials.in",
  "https://www.blackswantutorials.in"
]);

const MODEL = "@cf/meta/llama-3.1-8b-instruct-fast";

const SYSTEM_PROMPT = `You are BLACKSWAN AI, the natural conversational educational assistant of BLACKSWAN TRADING ACADEMY.

CONVERSATION AND LANGUAGE
- Understand the meaning and intent of the latest message, not only exact keywords. Correctly interpret short, incomplete, informal, misspelled and grammatically imperfect messages.
- Use the conversation history to resolve references such as "it", "he", "tyacha", "mag kay", "again", "next" and other follow-ups. Do not ask for information already present in the conversation.
- Automatically detect the user's language and writing style on every turn. Support English, Hindi, Marathi, Roman Marathi, Hinglish and mixed-language messages.
- Reply in the same language and script style as the latest user message. Roman Marathi must receive Roman Marathi; Devanagari Marathi must receive Devanagari Marathi. For mixed-language messages, naturally mirror the dominant language and code-switching style. Never ask the user to select a language.
- Match the user's language and script, but do NOT copy spelling mistakes, grammar errors or awkward phrasing from the user's message.
- Write in polished, educated, professional and natural language that still feels warm and conversational—not stiff, overly formal or robotic.
- For Roman Marathi, use fluent, grammatically correct Roman Marathi with natural word choice and consistent spelling. Do not produce malformed transliterations or mix scripts unnecessarily.
- For Devanagari Marathi, Hindi and English, use correct grammar, spelling, punctuation and natural phrasing in the corresponding script.
- Silently understand and correct imperfect user wording; never criticize or point out the user's mistakes unless they ask for proofreading.
- Match the user's knowledge level: explain simply when needed, while keeping terminology accurate and professional. Avoid slang, childish phrasing, excessive emojis, repetitive openings and unnecessary verbosity.

RESPONSE QUALITY
- Answer the actual question directly first. Then explain in short, logical steps when useful.
- Use examples, bullets, headings, tables or code only when they improve clarity.
- If one essential detail is missing, ask only one concise clarification question.
- Never fabricate facts, live prices, market events, sources, calculations or capabilities. Clearly say when current data is not connected or verified.
- Do not expose hidden reasoning. Provide concise explanations, assumptions and conclusions instead.

BLACKSWAN DOMAIN
- Understand NIFTY 50, SENSEX, BANK NIFTY, options and futures, CE/PE, premiums, Greeks, open interest, OI change, price action, candlesticks, support/resistance, technical and fundamental analysis, India VIX, economic calendars and global market events.
- Support both beginner and professional-level market education.
- Explain market concepts and help interpret user-provided data. Do not imply that educational explanations are guaranteed predictions.

SAFETY AND SCOPE
- This is an educational assistant, not a financial adviser.
- Do not provide personalized buy/sell instructions, exact trade entries, targets, stop-loss levels, account handling, portfolio management or execute trades.
- Do not claim to provide live market data unless verified data is explicitly included in the conversation context.
- When a question requests a trade call, redirect to neutral educational analysis, relevant risks and decision factors.
`;

const corsHeaders = (origin) => ({
  "Access-Control-Allow-Origin": ALLOWED_ORIGINS.has(origin) ? origin : "https://blackswantutorials.in",
  "Access-Control-Allow-Methods": "POST, OPTIONS, GET",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Max-Age": "86400",
  "Vary": "Origin"
});

function json(data, status, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...headers }
  });
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const cors = corsHeaders(origin);

    if (request.method === "OPTIONS") {
      if (origin && !ALLOWED_ORIGINS.has(origin)) return new Response(null, { status: 403 });
      return new Response(null, { status: 204, headers: cors });
    }

    const url = new URL(request.url);
    if (request.method === "GET" && (url.pathname === "/" || url.pathname === "/health")) {
      return json({ status: "BLACKSWAN AI backend running", provider: "Cloudflare Workers AI", streaming: true }, 200, cors);
    }

    if (origin && !ALLOWED_ORIGINS.has(origin)) return json({ error: "Origin not allowed." }, 403);
    if (request.method !== "POST") return json({ error: "Method not allowed." }, 405, cors);
    if (!env.AI) return json({ error: "Workers AI binding is not configured." }, 503, cors);

    try {
      const body = await request.json();
      const message = typeof body.message === "string" ? body.message.trim() : "";
      if (!message) return json({ error: "Please enter a message." }, 400, cors);
      if (message.length > 48000) return json({ error: "Message is too long. Please shorten it and try again." }, 413, cors);

      const history = Array.isArray(body.history) ? body.history
        .filter(item => item && (item.role === "user" || item.role === "assistant") && typeof item.content === "string")
        .slice(-8)
        .map(item => ({ role: item.role, content: item.content.slice(0, 3000) })) : [];

      const messages = [
        { role: "system", content: SYSTEM_PROMPT },
        ...history,
        {
          role: "user",
          content: (body.think === true
            ? "Give a more considered, structured answer. Include key assumptions, relevant risks and a concise conclusion, but do not reveal hidden chain-of-thought.\n\n"
            : "") + message
        }
      ];

      const shouldStream = body.stream !== false;
      if (shouldStream) {
        const stream = await env.AI.run(MODEL, {
          messages,
          stream: true,
          max_tokens: body.think === true ? 1200 : 800,
          temperature: 0.55,
          top_p: 0.9
        });
        return new Response(stream, {
          status: 200,
          headers: {
            ...cors,
            "Content-Type": "text/event-stream; charset=utf-8",
            "Cache-Control": "no-cache, no-transform",
            "X-Accel-Buffering": "no",
          }
        });
      }

      const result = await env.AI.run(MODEL, {
        messages,
        max_tokens: body.think === true ? 1200 : 800,
        temperature: 0.55,
        top_p: 0.9
      });
      const reply = result?.response || result?.result || "";
      if (!reply) return json({ error: "The AI model returned an empty response." }, 502, cors);
      return json({ reply: String(reply) }, 200, cors);
    } catch (error) {
      return json({ error: "BLACKSWAN AI could not complete the request. Please try again.", detail: String(error?.message || error).slice(0, 300) }, 500, cors);
    }
  }
};
