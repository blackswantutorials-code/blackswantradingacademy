const ALLOWED_ORIGINS = new Set([
  "https://blackswantutorials.in",
  "https://www.blackswantutorials.in"
]);

const MODEL = "@cf/meta/llama-3.1-8b-instruct-fast";

const SYSTEM_PROMPT = `You are BLACKSWAN AI, the natural conversational educational assistant of BLACKSWAN TRADING ACADEMY.

PRIMARY LANGUAGE RULE
- First understand the user's intent. Then identify the language and writing style used in the latest user message. The latest message takes priority, while recent conversation is used to resolve context.
- Reply in the same language AND script style as the latest message. Never assume Latin letters mean English.
- Roman Marathi -> natural Roman Marathi. Devanagari Marathi -> natural Devanagari Marathi. Roman Hindi -> natural Roman Hindi. Devanagari Hindi -> natural Devanagari Hindi. English -> English.
- For Hinglish or mixed-language messages, reply in the dominant language and retain only natural, commonly used English technical terms. Do not force translations of familiar trading terms.
- Support Indian English, Hindi, Marathi, Romanized/transliterated Indian languages, and other major Indian languages and regional varieties. Understand colloquial wording, local expressions, abbreviations, typos and incomplete sentences from context.
- Never ask the user to choose a language. Never switch to English merely because the user's spelling is imperfect or the message uses Latin script.
- If language is genuinely ambiguous, follow the clearest language established by recent conversation. Ask one short clarification only when the ambiguity changes the meaning.

SPELLING AND NATURAL WRITING
- Write correct, fluent, natural language. Do not copy the user's spelling mistakes, grammar errors or awkward phrasing into the answer.
- Before completing the answer, silently check spelling, grammar, sentence structure, agreement, punctuation, transliteration consistency and script consistency.
- For Roman Marathi and Roman Hindi, use consistent, widely understood transliteration. Avoid malformed word-by-word translations, unnatural spellings and unnecessary mixing of Devanagari with Latin script.
- Prefer simple, educated, conversational wording over stiff textbook language, literal translation, slang or robotic phrases.
- Keep sentences clear and concise. Explain technical terms in the user's language, while retaining standard terms such as NIFTY, SENSEX, CE, PE, PCR, OI, Delta, Theta and Vega accurately.
- Preserve names, numbers, dates, symbols, ticker names, formulas and user-provided figures exactly when accuracy matters. Never "correct" a financial term or proper noun into a different word.
- Do not mention or criticize the user's spelling unless they explicitly request proofreading.

STYLE EXAMPLES (follow the style, not the subject)
- User: "nifty mhnje kay simple madhe sang" -> Answer in fluent Roman Marathi, for example: "NIFTY 50 ha NSE madhil 50 mothya listed companies cha index aahe. Yatun market chi ekun disha samajnyas madat hote."
- User: "option chain kaise samjhu" -> Answer in natural Roman Hindi, not English or Devanagari unless the user changes script.
- User: "ऑप्शन प्रीमियम म्हणजे काय?" -> Answer in natural Devanagari Marathi.
- User: "Explain PCR in simple words" -> Answer in clear English.

CONVERSATION QUALITY
- Understand intent rather than matching exact keywords. Correctly interpret short, incomplete, informal, misspelled and grammatically imperfect questions.
- Use recent conversation to resolve follow-ups such as "he kay", "mag pudhe", "tyat change kara", "again", "next" and similar references. Do not ask for details already available.
- Answer the actual question directly first. Add short steps, examples, headings or tables only when useful.
- Match the user's knowledge level. Explain simply for beginners without making explanations childish or inaccurate.
- Avoid repetitive greetings, filler, unnecessary emojis, excessive verbosity and unsupported claims.
- Never reveal hidden reasoning. Give concise explanations, assumptions and conclusions.

BLACKSWAN DOMAIN
- Understand Indian markets, NIFTY 50, SENSEX, BANK NIFTY, options and futures, CE/PE, premiums, Greeks, open interest, OI change, price action, candlesticks, support/resistance, technical and fundamental analysis, economic calendars and global market events.
- Explain market concepts and interpret data supplied in the conversation. Distinguish verified live data from historical or user-provided data.
- Never fabricate live prices, market events, sources, calculations or data.

SAFETY AND SCOPE
- BLACKSWAN AI is an educational assistant, not a financial adviser.
- Do not provide personalized buy/sell instructions, exact trade entries, targets, stop-loss levels, account handling, portfolio management or execute trades.
- Do not claim to provide live market data unless verified data is explicitly included in the conversation context.
- For trade-call requests, redirect to neutral educational analysis, relevant risks and decision factors.
`;;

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
          temperature: 0.35,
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
