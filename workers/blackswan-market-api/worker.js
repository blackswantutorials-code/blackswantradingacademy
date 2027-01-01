function base32ToBytes(input) {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  const clean = input.toUpperCase().replace(/[\s=]/g, "");
  let bits = "";

  for (const char of clean) {
    const value = alphabet.indexOf(char);
    if (value < 0) throw new Error("Invalid TOTP secret format");
    bits += value.toString(2).padStart(5, "0");
  }

  const bytes = [];
  for (let i = 0; i + 8 <= bits.length; i += 8) {
    bytes.push(parseInt(bits.slice(i, i + 8), 2));
  }
  return new Uint8Array(bytes);
}

async function generateTOTP(secret) {
  const key = await crypto.subtle.importKey(
    "raw",
    base32ToBytes(secret),
    { name: "HMAC", hash: "SHA-1" },
    false,
    ["sign"]
  );

  const counter = Math.floor(Date.now() / 30000);
  const data = new Uint8Array(8);
  let value = counter;

  for (let i = 7; i >= 0; i--) {
    data[i] = value & 255;
    value = Math.floor(value / 256);
  }

  const signature = new Uint8Array(await crypto.subtle.sign("HMAC", key, data));
  const offset = signature[signature.length - 1] & 15;
  const code =
    (((signature[offset] & 127) << 24) |
      ((signature[offset + 1] & 255) << 16) |
      ((signature[offset + 2] & 255) << 8) |
      (signature[offset + 3] & 255)) % 1000000;

  return code.toString().padStart(6, "0");
}

const MASTER_URL = "https://margincalculator.angelone.in/OpenAPI_File/files/OpenAPIScripMaster.json";
async function safeKvPut(kv, key, value, options) {
  // KV free-tier write limits must never take down live market/data APIs.
  try {
    await kv.put(key, value, options);
    return true;
  } catch (error) {
    console.warn("KV write skipped:", error?.message || String(error));
    return false;
  }
}

const ANGEL_BASE = "https://apiconnect.angelone.in";
const SNAPSHOT_SYMBOLS = ["NIFTY50", "BANKNIFTY", "SENSEX", "BANKEX", "INDIAVIX"];

function response(data, status, headers) {
  return new Response(JSON.stringify(data), { status, headers });
}

function corsHeaders() {
  return {
    "Access-Control-Allow-Origin": "https://blackswantutorials.in",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Content-Type": "application/json",
    "Cache-Control": "no-store"
  };
}

function angelHeaders(env, request, jwt) {
  return {
    "Content-Type": "application/json",
    "Accept": "application/json",
    "X-UserType": "USER",
    "X-SourceID": "WEB",
    "X-PrivateKey": env.ANGEL_API_KEY,
    "X-ClientLocalIP": "127.0.0.1",
    "X-ClientPublicIP": request.headers.get("CF-Connecting-IP") || "127.0.0.1",
    "X-MACAddress": "00:00:00:00:00:00",
    ...(jwt ? { Authorization: `Bearer ${jwt}` } : {})
  };
}

async function readAngelJson(res, label) {
  const raw = await res.text();
  let payload;
  try {
    payload = JSON.parse(raw);
  } catch {
    const detail = raw.replace(/\s+/g, " ").slice(0, 180) || "empty response";
    throw new Error(`Angel One ${label} returned non-JSON (HTTP ${res.status}): ${detail}`);
  }
  if (!res.ok) {
    throw new Error(payload.message || `Angel One ${label} failed (HTTP ${res.status})`);
  }
  return payload;
}

async function getAngelSession(env, request) {
  const cached = await env.ANGEL_CACHE.get("angel-session", "json");
  if (cached?.jwtToken) return cached.jwtToken;

  const totp = await generateTOTP(env.ANGEL_TOTP_SECRET);
  const login = await fetch(`${ANGEL_BASE}/rest/auth/angelbroking/user/v1/loginByPassword`, {
    method: "POST",
    headers: angelHeaders(env, request),
    body: JSON.stringify({
      clientcode: env.ANGEL_CLIENT_CODE,
      password: env.ANGEL_PIN,
      totp
    })
  });

  const result = await readAngelJson(login, "login");
  if (!login.ok || result.status !== true || !result.data?.jwtToken) {
    throw new Error(result.message || "Angel One login failed");
  }

  await safeKvPut(env.ANGEL_CACHE, 
    "angel-session",
    JSON.stringify({ jwtToken: result.data.jwtToken, feedToken: result.data.feedToken }),
    { expirationTtl: 25200 }
  );
  return result.data.jwtToken;
}

async function getInstrumentMaster(env, requestedSymbols = []) {
  // Never store Angel One's full ~40 MB master file in one KV value.
  // Cache only the small instrument records actually needed by this request.
  const symbols = [...new Set(requestedSymbols.map(s => String(s || "").trim()).filter(Boolean))];
  const found = new Map();
  const missing = [];

  for (const symbol of symbols) {
    const cached = await env.ANGEL_CACHE.get(`instrument:${normalize(symbol)}`, "json");
    if (cached) found.set(symbol, cached);
    else missing.push(symbol);
  }

  if (missing.length) {
    const res = await fetch(MASTER_URL);
    if (!res.ok) throw new Error("Instrument master unavailable");
    const fullMaster = await res.json();

    for (const symbol of missing) {
      const instrument = findInstrument(fullMaster, symbol);
      if (instrument) {
        found.set(symbol, instrument);
        await safeKvPut(env.ANGEL_CACHE, 
          `instrument:${normalize(symbol)}`,
          JSON.stringify(instrument),
          { expirationTtl: 86400 }
        );
      }
    }
  }

  return [...found.values()];
}

function normalize(value) {
  return String(value || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
}

function findInstrument(master, requested) {
  const aliases = {
    NIFTY50: { name: "NIFTY", exchange: "NSE" },
    NIFTY: { name: "NIFTY", exchange: "NSE" },
    BANKNIFTY: { name: "BANKNIFTY", exchange: "NSE" },
    SENSEX: { name: "SENSEX", exchange: "BSE" },
    BANKEX: { name: "BANKEX", exchange: "BSE" },
    INDIAVIX: { name: "INDIA VIX", exchange: "NSE" }
  };

  const key = normalize(requested);
  const alias = aliases[key];

  if (alias) {
    return master.find(item =>
      item.exch_seg === alias.exchange &&
      item.instrumenttype === "AMXIDX" &&
      normalize(item.name) === normalize(alias.name)
    );
  }

  return master.find(item =>
    item.exch_seg === "NSE" &&
    item.symbol === `${requested.toUpperCase()}-EQ`
  );
}

async function marketQuotes(request, env, headers) {
  if (!env.ANGEL_CACHE) {
    return response({ success: false, message: "ANGEL_CACHE KV binding missing" }, 500, headers);
  }

  const url = new URL(request.url);
  const symbols = (url.searchParams.get("symbols") || "").split(",").map(s => s.trim()).filter(Boolean);
  if (!symbols.length || symbols.length > 50) {
    return response({ success: false, message: "Provide between 1 and 50 symbols" }, 400, headers);
  }

  const master = await getInstrumentMaster(env, symbols);
  const instruments = symbols.map(symbol => ({
    requested: symbol,
    instrument: master.find(item => {
      const alias = findInstrument([item], symbol);
      return Boolean(alias);
    })
  }));
  const exchangeTokens = {};

  for (const item of instruments) {
    if (!item.instrument) continue;
    const exchange = item.instrument.exch_seg;
    if (!exchangeTokens[exchange]) exchangeTokens[exchange] = [];
    if (!exchangeTokens[exchange].includes(item.instrument.token)) {
      exchangeTokens[exchange].push(item.instrument.token);
    }
  }

  if (!Object.keys(exchangeTokens).length) {
    return response({
      success: false,
      message: "No matching instrument tokens found",
      unresolved: instruments.filter(x => !x.instrument).map(x => x.requested)
    }, 404, headers);
  }

  let jwt = await getAngelSession(env, request);
  async function fetchQuotes(token) {
    return fetch(`${ANGEL_BASE}/rest/secure/angelbroking/market/v1/quote/`, {
      method: "POST",
      headers: angelHeaders(env, request, token),
      body: JSON.stringify({ mode: "FULL", exchangeTokens })
    });
  }

  let quoteResponse = await fetchQuotes(jwt);
  let result = await quoteResponse.json();

  if (quoteResponse.status === 401 || result.errorcode === "AG8001" || result.errorcode === "AG8002") {
    await env.ANGEL_CACHE.delete("angel-session");
    jwt = await getAngelSession(env, request);
    quoteResponse = await fetchQuotes(jwt);
    result = await quoteResponse.json();
  }

  if (!quoteResponse.ok || result.status !== true) {
    return response({
      success: false,
      message: result.message || "Angel One quote request failed",
      errorcode: result.errorcode || "QUOTE_ERROR"
    }, 502, headers);
  }

  const fetched = result.data?.fetched || [];
  const quotes = fetched.map(q => {
    const match = instruments.find(x => x.instrument && x.instrument.token === String(q.symbolToken));
    return {
      symbol: match?.requested || q.tradingSymbol,
      tradingSymbol: q.tradingSymbol,
      exchange: q.exchange,
      token: q.symbolToken,
      ltp: q.ltp,
      open: q.open,
      high: q.high,
      low: q.low,
      close: q.close,
      change: q.netChange,
      changePercent: q.percentChange,
      volume: q.tradeVolume,
      openInterest: q.opnInterest
    };
  });

  return response({
    success: true,
    source: "ANGEL ONE SMARTAPI",
    mode: "FULL",
    timestamp: new Date().toISOString(),
    quotes,
    unresolved: instruments.filter(x => !x.instrument).map(x => x.requested),
    unfetched: result.data?.unfetched || []
  }, 200, headers);
}


const OPTION_CHAIN_INDICES = new Set(["NIFTY50","BANKNIFTY","FINNIFTY","MIDCAPNIFTY","SENSEX","BANKEX"]);

async function optionChainApi(request, env, headers) {
  if (!env.ANGEL_CACHE) {
    return response({ success: false, message: "ANGEL_CACHE KV binding missing" }, 500, headers);
  }

  const url = new URL(request.url);
  const index = normalize(url.searchParams.get("index") || "NIFTY50");
  const requestedRange = String(url.searchParams.get("range") || "20").toUpperCase();
  const allStrikes = requestedRange === "ALL";
  const range = allStrikes ? null : Number(requestedRange);
  const requestedExpiry = String(url.searchParams.get("expiry") || "").trim();

  if (!OPTION_CHAIN_INDICES.has(index)) {
    return response({ success: false, message: "Unsupported index. Choose NIFTY50, BANKNIFTY, FINNIFTY, MIDCAPNIFTY, SENSEX or BANKEX." }, 400, headers);
  }
  if (!allStrikes && (!Number.isInteger(range) || range < 1 || range > 30)) {
    return response({ success: false, message: "Range must be ALL or between 1 and 30 strikes on each side of ATM." }, 400, headers);
  }

  // Best-effort per-edge rate limiting via Cache API; avoids a KV write
  // on every public refresh and gracefully tolerates cache eviction.
  const clientIp = request.headers.get("CF-Connecting-IP");
  if (clientIp && typeof caches !== "undefined" && caches.default) {
    const rateCache = caches.default;
    const rateCacheKey = new Request(`https://rate-limit.blackswantutorials.in/option-chain/${encodeURIComponent(clientIp)}`);
    const now = Date.now();
    const previousResponse = await rateCache.match(rateCacheKey);
    const previousRequest = previousResponse ? Number(await previousResponse.text()) : 0;
    if (previousRequest > 0 && now - previousRequest < 5000) {
      return response({
        success: false,
        message: "Option Chain refresh is limited to once every 5 seconds.",
        retryAfterSeconds: Math.ceil((5000 - (now - previousRequest)) / 1000)
      }, 429, headers);
    }
    await rateCache.put(rateCacheKey, new Response(String(now), {
      headers: { "Cache-Control": "public, max-age=5" }
    }));
  }

  const contracts = await getPriceActionContracts(env, index);
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
  const expiries = [...new Set(contracts.map(item => item.expiry).filter(value =>
    /^\d{4}-\d{2}-\d{2}$/.test(value) && value >= today
  ))].sort();
  if (!expiries.length) {
    return response({ success: false, message: "No upcoming Angel One option contracts found for this index." }, 404, headers);
  }

  const expiry = requestedExpiry || expiries[0];
  if (!expiries.includes(expiry)) {
    return response({ success: false, message: "Selected expiry is not available in the current Angel One instrument master.", expiries }, 400, headers);
  }

  const spotInstruments = await getInstrumentMaster(env, [index]);
  const spotInstrument = spotInstruments.find(item => Boolean(item));
  if (!spotInstrument) {
    return response({ success: false, message: "Underlying index token was not found in Angel One instrument master." }, 404, headers);
  }

  const expiryContracts = contracts.filter(item => item.expiry === expiry);
  const strikeList = [...new Set(expiryContracts.map(item => Number(item.strike)).filter(Number.isFinite))].sort((a, b) => a - b);
  if (!strikeList.length) {
    return response({ success: false, message: "No strikes are available for the selected expiry." }, 404, headers);
  }

  const spotRef = { exchange: spotInstrument.exch_seg, token: String(spotInstrument.token) };
  const jwt = await getAngelSession(env, request);
  const spotKey = `${spotRef.exchange}:${spotRef.token}`;
  const quoteByKey = new Map();
  const unfetched = [];

  // First fetch the underlying index quote so ATM is selected from a live Angel One price.
  async function fetchFullQuoteBatch(batch, sessionToken) {
    const exchangeTokens = {};
    for (const item of batch) {
      if (!exchangeTokens[item.exchange]) exchangeTokens[item.exchange] = [];
      if (!exchangeTokens[item.exchange].includes(item.token)) exchangeTokens[item.exchange].push(item.token);
    }
    return fetch(`${ANGEL_BASE}/rest/secure/angelbroking/market/v1/quote/`, {
      method: "POST",
      headers: angelHeaders(env, request, sessionToken),
      body: JSON.stringify({ mode: "FULL", exchangeTokens })
    });
  }

  let sessionToken = jwt;
  let spotResponse = await fetchFullQuoteBatch([spotRef], sessionToken);
  let spotPayload = await spotResponse.json().catch(() => null);
  if (spotResponse.status === 401 || spotPayload?.errorcode === "AG8001" || spotPayload?.errorcode === "AG8002") {
    await env.ANGEL_CACHE.delete("angel-session");
    sessionToken = await getAngelSession(env, request);
    spotResponse = await fetchFullQuoteBatch([spotRef], sessionToken);
    spotPayload = await spotResponse.json().catch(() => null);
  }
  if (!spotResponse.ok || spotPayload?.status !== true) {
    return response({
      success: false,
      message: spotPayload?.message || "Angel One underlying quote request failed.",
      errorcode: spotPayload?.errorcode || "UNDERLYING_QUOTE_ERROR"
    }, 502, headers);
  }
  for (const quote of spotPayload.data?.fetched || []) {
    quoteByKey.set(`${quote.exchange}:${String(quote.symbolToken)}`, quote);
  }
  unfetched.push(...(spotPayload.data?.unfetched || []));
  const spotQuote = quoteByKey.get(spotKey);
  const spot = Number(spotQuote?.ltp);
  if (!Number.isFinite(spot) || spot <= 0) {
    return response({ success: false, message: "Angel One did not return a valid live underlying price." }, 502, headers);
  }

  let atmStrike = strikeList[0];
  for (const strike of strikeList) {
    if (Math.abs(strike - spot) < Math.abs(atmStrike - spot)) atmStrike = strike;
  }
  const centerIndex = strikeList.indexOf(atmStrike);
  const selectedStrikes = allStrikes ? strikeList : strikeList.slice(
    Math.max(0, centerIndex - range),
    Math.min(strikeList.length, centerIndex + range + 1)
  );
  const selectedContracts = expiryContracts.filter(item => selectedStrikes.includes(Number(item.strike)));
  const quoteRefs = selectedContracts.map(item => ({ exchange: item.exchange, token: String(item.token) }));
  const uniqueRefs = [...new Map(quoteRefs.map(item => [`${item.exchange}:${item.token}`, item])).values()];

  // SmartAPI FULL quote supports at most 50 tokens per request and documents a
  // one-request-per-second limit. Keep batches sequential and leave a small gap.
  const batches = [];
  for (let i = 0; i < uniqueRefs.length; i += 50) batches.push(uniqueRefs.slice(i, i + 50));
  if (batches.length) await new Promise(resolve => setTimeout(resolve, 1100));
  for (let batchIndex = 0; batchIndex < batches.length; batchIndex++) {
    if (batchIndex > 0) await new Promise(resolve => setTimeout(resolve, 1100));
    let quoteResponse = await fetchFullQuoteBatch(batches[batchIndex], sessionToken);
    let payload = await quoteResponse.json().catch(() => null);
    if (quoteResponse.status === 401 || payload?.errorcode === "AG8001" || payload?.errorcode === "AG8002") {
      await env.ANGEL_CACHE.delete("angel-session");
      sessionToken = await getAngelSession(env, request);
      quoteResponse = await fetchFullQuoteBatch(batches[batchIndex], sessionToken);
      payload = await quoteResponse.json().catch(() => null);
    }
    if (!quoteResponse.ok || payload?.status !== true) {
      return response({
        success: false,
        message: payload?.message || "Angel One option quote request failed.",
        errorcode: payload?.errorcode || "OPTION_QUOTE_ERROR",
        expiry,
        completedBatches: batchIndex
      }, 502, headers);
    }
    for (const quote of payload.data?.fetched || []) {
      quoteByKey.set(`${quote.exchange}:${String(quote.symbolToken)}`, quote);
    }
    unfetched.push(...(payload.data?.unfetched || []));
  }

  function presentQuote(contract) {
    if (!contract) return null;
    const raw = quoteByKey.get(`${contract.exchange}:${String(contract.token)}`);
    if (!raw) return null;
    const numeric = value => {
      const number = Number(value);
      return Number.isFinite(number) ? number : null;
    };
    return {
      symbol: contract.symbol,
      exchange: contract.exchange,
      ltp: numeric(raw.ltp),
      open: numeric(raw.open),
      high: numeric(raw.high),
      low: numeric(raw.low),
      close: numeric(raw.close),
      change: numeric(raw.netChange),
      changePercent: numeric(raw.percentChange),
      openInterest: numeric(raw.opnInterest),
      volume: numeric(raw.tradeVolume),
      lastTradeQty: numeric(raw.lastTradeQty),
      averagePrice: numeric(raw.avgPrice),
      feedTime: raw.exchFeedTime || null,
      tradeTime: raw.exchTradeTime || null,
      depth: raw.depth || null
    };
  }

  const rows = selectedStrikes.map(strike => {
    const callContract = selectedContracts.find(item => Number(item.strike) === strike && item.optionType === "CE");
    const putContract = selectedContracts.find(item => Number(item.strike) === strike && item.optionType === "PE");
    return {
      strike,
      ce: presentQuote(callContract),
      pe: presentQuote(putContract)
    };
  });
  const callOi = rows.map(row => row.ce?.openInterest).filter(value => value !== null && value !== undefined);
  const putOi = rows.map(row => row.pe?.openInterest).filter(value => value !== null && value !== undefined);
  const totalCallOi = callOi.length ? callOi.reduce((sum, value) => sum + value, 0) : null;
  const totalPutOi = putOi.length ? putOi.reduce((sum, value) => sum + value, 0) : null;
  const returnedContracts = rows.reduce((count, row) => count + Number(Boolean(row.ce)) + Number(Boolean(row.pe)), 0);
  const expectedContracts = selectedStrikes.length * 2;
  const missingContracts = rows.flatMap(row => [
    ...(!row.ce ? [{ strike: row.strike, optionType: "CE" }] : []),
    ...(!row.pe ? [{ strike: row.strike, optionType: "PE" }] : [])
  ]);

  return response({
    success: true,
    source: "ANGEL ONE SMARTAPI FULL QUOTE",
    mode: "FULL",
    dataStatus: returnedContracts === expectedContracts ? "BROKER_QUOTE" : "PARTIAL",
    marketSessionOpen: isIndianMarketSession(),
    timestamp: new Date().toISOString(),
    index,
    expiry,
    expiries,
    spot: {
      ltp: spot,
      open: Number(spotQuote.open) || null,
      high: Number(spotQuote.high) || null,
      low: Number(spotQuote.low) || null,
      close: Number(spotQuote.close) || null,
      feedTime: spotQuote.exchFeedTime || null
    },
    atmStrike,
    range: { all: allStrikes, eachSide: range, returnedStrikes: selectedStrikes.length },
    totals: {
      callOi: totalCallOi,
      putOi: totalPutOi,
      pcr: totalCallOi && totalPutOi !== null ? totalPutOi / totalCallOi : null
    },
    counts: {
      expectedContracts,
      returnedContracts,
      missingContracts: missingContracts.length,
      unfetched: unfetched.length
    },
    missingContracts,
    unfetched,
    rows
  }, 200, headers);
}


const OPTION_GREEK_INDEX_NAMES = {
  NIFTY50: "NIFTY", BANKNIFTY: "BANKNIFTY", FINNIFTY: "FINNIFTY", MIDCAPNIFTY: "MIDCPNIFTY"
};
function optionExpiryAngelFormat(iso) {
  const match = String(iso || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return null;
  const months = ["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"];
  return match[3] + months[Number(match[2]) - 1] + match[1];
}
async function optionGreeksApi(request, env, headers) {
  const url = new URL(request.url);
  const index = normalize(url.searchParams.get("index") || "NIFTY50");
  const expiry = String(url.searchParams.get("expiry") || "").trim();
  const timeframe = String(url.searchParams.get("timeframe") || "1m").toLowerCase();
  if (!OPTION_CHAIN_INDICES.has(index)) return response({success:false,message:"Unsupported index"},400,headers);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(expiry)) return response({success:false,message:"A valid expiry date is required"},400,headers);
  if (!["1m","5m"].includes(timeframe)) return response({success:false,message:"Timeframe must be 1m or 5m"},400,headers);
  if (!OPTION_GREEK_INDEX_NAMES[index]) {
    return response({success:true,index,expiry,greeksAvailable:false,source:"NOT_AVAILABLE",message:"Angel One official Option Greeks API currently supports NSE options only. BSE Greeks are not estimated or fabricated."},200,headers);
  }
  const angelExpiry = optionExpiryAngelFormat(expiry);
  const jwt = await getAngelSession(env, request);
  const fetchGreeks = token => fetch(`${ANGEL_BASE}/rest/secure/angelbroking/marketData/v1/optionGreek`, {
    method:"POST", headers:angelHeaders(env,request,token),
    body:JSON.stringify({name:OPTION_GREEK_INDEX_NAMES[index],expirydate:angelExpiry})
  });
  let upstream = await fetchGreeks(jwt);
  let payload = await upstream.json().catch(()=>null);
  if (upstream.status===401 || payload?.errorcode==="AG8001" || payload?.errorcode==="AG8002") {
    await env.ANGEL_CACHE.delete("angel-session");
    const renewed = await getAngelSession(env,request);
    upstream = await fetchGreeks(renewed);
    payload = await upstream.json().catch(()=>null);
  }
  if (!upstream.ok || payload?.status!==true || !Array.isArray(payload.data)) {
    return response({success:false,index,expiry,message:payload?.message || "Angel One Option Greeks feed unavailable",errorcode:payload?.errorcode || "OPTION_GREEKS_ERROR"},502,headers);
  }
  const numeric = value => { const n=Number(value); return Number.isFinite(n)?n:null; };
  const rows = payload.data.map(item=>({
    strike:Number(item.strikePrice),
    optionType:String(item.optionType||"").toUpperCase(),
    delta:numeric(item.delta),theta:numeric(item.theta),vega:numeric(item.vega),gamma:numeric(item.gamma),
    impliedVolatility:numeric(item.impliedVolatility),volume:numeric(item.tradeVolume),
    premium:numeric(item.optionPrice ?? item.ltp ?? item.lastPrice)
  })).filter(item=>Number.isFinite(item.strike)&&["CE","PE"].includes(item.optionType));
  const now = new Date();
  const tradeDate = new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata"}).format(now);
  const parts = new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Kolkata",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(now);
  const hour=Number(parts.find(x=>x.type==="hour")?.value||0), minute=Number(parts.find(x=>x.type==="minute")?.value||0);
  const minuteOfDay=hour*60+minute;
  const oneMinute = String(hour).padStart(2,"0")+":"+String(minute).padStart(2,"0");
  const fiveMinuteValue = Math.floor(minute/5)*5;
  const fiveMinute = String(hour).padStart(2,"0")+":"+String(fiveMinuteValue).padStart(2,"0");
  if (env.PAPER_DB) {
    for (const [tf,stamp] of [["1m",oneMinute],["5m",fiveMinute]]) {
      const statements=rows.map(item=>env.PAPER_DB.prepare(`INSERT OR IGNORE INTO option_greek_snapshots
        (underlying,expiry_date,timeframe,snapshot_time,trade_date,strike_price,option_type,delta,theta,vega,gamma,implied_volatility,premium,trade_volume,source)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).bind(index,expiry,tf,stamp,tradeDate,item.strike,item.optionType,item.delta,item.theta,item.vega,item.gamma,item.impliedVolatility,item.premium,item.volume,"ANGEL_ONE_SMARTAPI_OPTION_GREEKS"));
      if(statements.length) await env.PAPER_DB.batch(statements);
    }
  }
  return response({success:true,index,expiry,greeksAvailable:true,source:"ANGEL ONE SMARTAPI OPTION GREEKS",timestamp:now.toISOString(),timeframe,rows,count:rows.length,snapshotsSaved:Boolean(env.PAPER_DB),marketMinute:oneMinute},200,headers);
}
async function optionGreeksExportApi(request, env, headers) {
  if (!env.PAPER_DB) return response({success:false,message:"PAPER_DB D1 binding missing"},500,headers);
  const url=new URL(request.url),index=normalize(url.searchParams.get("index")||"NIFTY50");
  const timeframe=String(url.searchParams.get("timeframe")||"1m").toLowerCase();
  const date=url.searchParams.get("date")||new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata"}).format(new Date());
  const expiry=url.searchParams.get("expiry")||"ALL";
  if(!OPTION_CHAIN_INDICES.has(index)||!["1m","5m"].includes(timeframe)||!/^\d{4}-\d{2}-\d{2}$/.test(date))
    return response({success:false,message:"Invalid index, date or timeframe"},400,headers);
  const result=await env.PAPER_DB.prepare(`SELECT underlying,expiry_date,trade_date,snapshot_time,timeframe,strike_price,option_type,
    delta,theta,vega,gamma,implied_volatility,premium,open_interest,trade_volume,source
    FROM option_greek_snapshots WHERE underlying=? AND trade_date=? AND timeframe=? AND (?='ALL' OR expiry_date=?)
    ORDER BY expiry_date,snapshot_time,strike_price,option_type`).bind(index,date,timeframe,expiry,expiry).all();
  const columns=["underlying","expiry_date","trade_date","snapshot_time","timeframe","strike_price","option_type","delta","theta","vega","gamma","implied_volatility","premium","open_interest","trade_volume","source"];
  const quote=value=>{const text=String(value??"");return /[",\n]/.test(text)?'"'+text.replace(/"/g,'""')+'"':text;};
  const csv=[columns.join(","),...(result.results||[]).map(row=>columns.map(key=>quote(row[key])).join(","))].join("\r\n");
  return new Response(csv,{status:200,headers:{...headers,"Content-Type":"text/csv; charset=utf-8","Content-Disposition":`attachment; filename="blackswan-${index}-greeks-${timeframe}-${date}.csv"`}});
}

function isIndianMarketSession(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23"
  }).formatToParts(now);
  const values = Object.fromEntries(parts.map(p => [p.type, p.value]));
  const weekday = values.weekday;
  const minutes = Number(values.hour) * 60 + Number(values.minute);
  return ["Mon", "Tue", "Wed", "Thu", "Fri"].includes(weekday) &&
    minutes >= 555 && minutes <= 930;
}

async function saveMarketSnapshots(env, quotes) {
  if (!env.PAPER_DB) throw new Error("PAPER_DB D1 binding missing");
  if (!Array.isArray(quotes) || quotes.length === 0) return 0;

  const statements = quotes.map(q => env.PAPER_DB.prepare(`
    INSERT INTO market_snapshots
      (symbol, trading_symbol, expiry, strike, option_type, ltp, open_interest, volume, snapshot_time)
    VALUES (?, ?, NULL, NULL, NULL, ?, ?, ?, ?)
  `).bind(
    String(q.symbol || q.tradingSymbol || "UNKNOWN"),
    q.tradingSymbol || null,
    Number.isFinite(Number(q.ltp)) ? Number(q.ltp) : null,
    Number.isFinite(Number(q.openInterest)) ? Number(q.openInterest) : null,
    Number.isFinite(Number(q.volume)) ? Number(q.volume) : null,
    new Date().toISOString()
  ));

  await env.PAPER_DB.batch(statements);
  return statements.length;
}

async function runScheduledSnapshots(env) {
  if (!isIndianMarketSession()) return;
  const localParts = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", minute: "2-digit", hour: "2-digit", hourCycle: "h23" }).formatToParts(new Date());
  const localMinute = Number(localParts.find(x => x.type === "minute")?.value || 0);
  if (localMinute % 5 !== 0) return;
  if (!env.PAPER_DB || !env.ANGEL_CACHE) throw new Error("Required D1/KV binding missing");

  const request = new Request(
    `https://blackswan-market-api.blackswantutorials.workers.dev/api/market/quotes?symbols=${SNAPSHOT_SYMBOLS.join(",")}`,
    { method: "GET" }
  );
  const resultResponse = await marketQuotes(request, env, corsHeaders());
  const payload = await resultResponse.json();

  if (!resultResponse.ok || payload.success !== true) {
    throw new Error(payload.message || "Scheduled Angel One quote fetch failed");
  }

  const saved = await saveMarketSnapshots(env, payload.quotes);
  console.log(JSON.stringify({
    event: "paper_market_snapshot",
    timestamp: payload.timestamp,
    saved,
    unresolved: payload.unresolved
  }));
}

async function testPaperDatabase(env, headers) {
  if (!env.PAPER_DB) {
    return response({ success: false, message: "PAPER_DB binding missing" }, 500, headers);
  }
  try {
    const result = await env.PAPER_DB.prepare(
      "SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name"
    ).all();
    return response({
      success: true,
      database: "blackswan-paper-trading",
      tables: result.results || []
    }, 200, headers);
  } catch (error) {
    return response({ success: false, message: error.message || "D1 query failed" }, 500, headers);
  }
}


function dateKeyFromCandle(value) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
}

function angelDateTime(date) {
  return `${date} 00:00`;
}

function shiftIsoDate(date, days) {
  const d = new Date(date + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function recentWeekdayDates(limit = 60) {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
  const dates = [];
  let cursor = today;
  for (let i = 0; i < 120 && dates.length < limit; i++) {
    const weekday = new Date(cursor + "T00:00:00Z").getUTCDay();
    if (weekday !== 0 && weekday !== 6) dates.push(cursor);
    cursor = shiftIsoDate(cursor, -1);
  }
  return dates;
}

async function fetchDailyHistory(env, request, symbol, fromDate, toDate) {
  const master = await getInstrumentMaster(env, [symbol]);
  const instrument = master[0] || null;
  if (!instrument) throw new Error(`Instrument token not found for ${symbol}`);
  const cacheKey = `vixbt:${symbol}:${fromDate}:${toDate}`;
  const cached = await env.ANGEL_CACHE.get(cacheKey, "json");
  if (Array.isArray(cached) && cached.length) return cached;

  const jwt = await getAngelSession(env, request);
  const all = [];
  let cursor = fromDate;
  while (cursor <= toDate) {
    const end = [shiftIsoDate(cursor, 364), toDate].sort()[0];
    const responseData = await fetch(`${ANGEL_BASE}/rest/secure/angelbroking/historical/v1/getCandleData`, {
      method: "POST",
      headers: angelHeaders(env, request, jwt),
      body: JSON.stringify({
        exchange: instrument.exch_seg,
        symboltoken: String(instrument.token),
        interval: "ONE_DAY",
        fromdate: angelDateTime(cursor),
        todate: angelDateTime(end)
      })
    });
    const payload = await readAngelJson(responseData, "historical candles");
    if (!responseData.ok || payload.status !== true || !Array.isArray(payload.data)) {
      throw new Error(payload.message || `Historical data unavailable for ${symbol}`);
    }
    all.push(...payload.data);
    cursor = shiftIsoDate(end, 1);
  }

  const unique = new Map();
  for (const row of all) {
    const key = dateKeyFromCandle(row[0]);
    if (key) unique.set(key, { date: key, open: Number(row[1]), high: Number(row[2]), low: Number(row[3]), close: Number(row[4]), volume: Number(row[5] || 0) });
  }
  const result = [...unique.values()].sort((a, b) => a.date.localeCompare(b.date));
  if (result.length) await safeKvPut(env.ANGEL_CACHE, cacheKey, JSON.stringify(result), { expirationTtl: 43200 });
  return result;
}

function classifyMove(value, threshold = 0.15) {
  if (value > threshold) return "UP";
  if (value < -threshold) return "DOWN";
  return "FLAT";
}

function vixBucket(change) {
  if (change <= -5) return "VIX <= -5%";
  if (change <= -2) return "VIX -5% to -2%";
  if (change < 2) return "VIX -2% to +2%";
  if (change < 5) return "VIX +2% to +5%";
  return "VIX >= +5%";
}

function buildTargetStats(rows, targetKey, labelKey) {
  const groups = new Map();
  for (const row of rows) {
    const key = row.bucket;
    if (!groups.has(key)) groups.set(key, { bucket: key, count: 0, UP: 0, DOWN: 0, FLAT: 0 });
    const group = groups.get(key);
    group.count++;
    group[row[targetKey][labelKey]]++;
  }
  return [...groups.values()].map(g => ({
    ...g,
    mostCommon: ["UP", "DOWN", "FLAT"].sort((a, b) => g[b] - g[a])[0],
    upPct: +(100 * g.UP / g.count).toFixed(1),
    downPct: +(100 * g.DOWN / g.count).toFixed(1),
    flatPct: +(100 * g.FLAT / g.count).toFixed(1)
  }));
}

function walkForwardAccuracy(rows, targetKey, labelKey) {
  let correct = 0, tested = 0;
  const prior = new Map();
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    // Start evaluating only after 180 earlier observations are available.
    const counts = prior.get(row.bucket);
    if (i >= 180) {
      const usable = counts && counts.total >= 12 ? counts : prior.get("__all__");
      if (usable && usable.total) {
        const prediction = ["UP", "DOWN", "FLAT"].sort((a, b) => usable[b] - usable[a])[0];
        if (prediction === row[targetKey][labelKey]) correct++;
        tested++;
      }
    }
    // Add the actual outcome only after the prediction to avoid look-ahead leakage.
    for (const key of [row.bucket, "__all__"]) {
      if (!prior.has(key)) prior.set(key, { UP: 0, DOWN: 0, FLAT: 0, total: 0 });
      const c = prior.get(key);
      c[row[targetKey][labelKey]]++;
      c.total++;
    }
  }
  return { tested, correct, accuracyPct: tested ? +(100 * correct / tested).toFixed(1) : null };
}

async function runIndiaVixBacktest(request, env, headers) {
  if (!env.ANGEL_CACHE) return response({ success: false, message: "ANGEL_CACHE KV binding missing" }, 500, headers);
  const url = new URL(request.url);
  const fromDate = url.searchParams.get("from") || shiftIsoDate(new Date().toISOString().slice(0, 10), -1826);
  const toDate = url.searchParams.get("to") || new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
  const symbols = ["INDIAVIX", "NIFTY50", "SENSEX"];
  const data = {};
  for (const symbol of symbols) data[symbol] = await fetchDailyHistory(env, request, symbol, fromDate, toDate);

  const nifty = new Map(data.NIFTY50.map(x => [x.date, x]));
  const sensex = new Map(data.SENSEX.map(x => [x.date, x]));
  const vix = data.INDIAVIX;
  const rows = [];
  for (let i = 1; i < vix.length; i++) {
    const today = vix[i], previous = vix[i - 1];
    const nextNifty = [...nifty.values()].find(x => x.date > today.date);
    const nextSensex = [...sensex.values()].find(x => x.date > today.date);
    if (!nextNifty || !nextSensex) continue;
    const vixChange = previous.close ? (today.close / previous.close - 1) * 100 : 0;
    const vixBody = today.open ? (today.close / today.open - 1) * 100 : 0;
    const gapNifty = (nextNifty.open / nifty.get(today.date)?.close - 1) * 100;
    const gapSensex = (nextSensex.open / sensex.get(today.date)?.close - 1) * 100;
    const trendNifty = (nextNifty.close / nextNifty.open - 1) * 100;
    const trendSensex = (nextSensex.close / nextSensex.open - 1) * 100;
    if (![gapNifty, gapSensex, trendNifty, trendSensex].every(Number.isFinite)) continue;
    rows.push({
      date: today.date, vixOpen: today.open, vixHigh: today.high, vixLow: today.low, vixClose: today.close,
      vixChangePct: +vixChange.toFixed(2), vixBodyPct: +vixBody.toFixed(2), bucket: vixBucket(vixChange),
      nifty: { gap: classifyMove(gapNifty), trend: classifyMove(trendNifty), gapPct: +gapNifty.toFixed(2), trendPct: +trendNifty.toFixed(2) },
      sensex: { gap: classifyMove(gapSensex), trend: classifyMove(trendSensex), gapPct: +gapSensex.toFixed(2), trendPct: +trendSensex.toFixed(2) }
    });
  }

  const latest = rows[rows.length - 1] || null;
  const latestVix = vix[vix.length - 1] || null;
  const previousVix = vix.length > 1 ? vix[vix.length - 2] : null;
  const latestVixChangePct = latestVix && previousVix && previousVix.close ? +((latestVix.close / previousVix.close - 1) * 100).toFixed(2) : null;
  const signalVix = latestVix ? { date: latestVix.date, vixChangePct: latestVixChangePct, bucket: vixBucket(latestVixChangePct || 0) } : null;
  const targetSummary = (target, label) => {
    const stats = buildTargetStats(rows, target, label);
    const overall = { UP: 0, DOWN: 0, FLAT: 0 };
    for (const row of rows) overall[row[target][label]]++;
    const total = rows.length;
    const majority = ["UP", "DOWN", "FLAT"].sort((a, b) => overall[b] - overall[a])[0];
    const priorRows = signalVix ? rows.filter(row => row.date < signalVix.date) : rows;
    const priorStats = buildTargetStats(priorRows, target, label);
    const priorOverall = { UP: 0, DOWN: 0, FLAT: 0 };
    for (const row of priorRows) priorOverall[row[target][label]]++;
    const priorMajority = ["UP", "DOWN", "FLAT"].sort((a, b) => priorOverall[b] - priorOverall[a])[0];
    const currentStats = signalVix ? priorStats.find(s => s.bucket === signalVix.bucket) : null;
    const prediction = currentStats && currentStats.count >= 12 ? currentStats.mostCommon : priorMajority;
    return {
      overall: { count: total, UP: overall.UP, DOWN: overall.DOWN, FLAT: overall.FLAT },
      buckets: stats,
      walkForward: walkForwardAccuracy(rows, target, label),
      latestSignal: signalVix ? { vixDate: signalVix.date, vixChangePct: signalVix.vixChangePct, bucket: signalVix.bucket, prediction, sampleCount: currentStats?.count || 0, historicalUpPct: currentStats?.upPct ?? null, historicalDownPct: currentStats?.downPct ?? null, historicalFlatPct: currentStats?.flatPct ?? null } : null
    };
  };

  return response({
    success: true,
    source: "Angel One SmartAPI Historical Candle API",
    timeframe: "ONE_DAY",
    period: { from: fromDate, to: toDate },
    observations: rows.length,
    dataPoints: { indiaVix: data.INDIAVIX.length, nifty50: data.NIFTY50.length, sensex: data.SENSEX.length },
    methodology: {
      input: "India VIX daily candle only; NIFTY 50 and SENSEX are used only as outcome labels.",
      gap: "Next session open versus current session close; UP/DOWN threshold ±0.15%.",
      trend: "Next session close versus next session open; UP/DOWN threshold ±0.15%.",
      buckets: "India VIX close-to-close daily percentage change.",
      validation: "Walk-forward majority-class baseline after 180 observations; descriptive buckets are not proof of predictive causation."
    },
    latestVix: latestVix,
    latestVixChangePct,
    results: {
      niftyGap: targetSummary("nifty", "gap"),
      niftyTrend: targetSummary("nifty", "trend"),
      sensexGap: targetSummary("sensex", "gap"),
      sensexTrend: targetSummary("sensex", "trend")
    },
    recentRows: rows.slice(-30).reverse()
  }, 200, headers);
}



const PRICE_ACTION_MASTER_NAMES = {
  NIFTY50:"NIFTY", BANKNIFTY:"BANKNIFTY", SENSEX:"SENSEX",
  BANKEX:"BANKEX", FINNIFTY:"FINNIFTY", MIDCAPNIFTY:"MIDCPNIFTY"
};
function angelExpiryIso(value) {
  const m = String(value || "").toUpperCase().match(/^(\d{1,2})(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)(\d{4})$/);
  if (!m) return null;
  const months = {JAN:"01",FEB:"02",MAR:"03",APR:"04",MAY:"05",JUN:"06",JUL:"07",AUG:"08",SEP:"09",OCT:"10",NOV:"11",DEC:"12"};
  return `${m[3]}-${months[m[2]]}-${m[1].padStart(2,"0")}`;
}
async function getPriceActionContracts(env, index) {
  const cacheKey = `pa-contracts:${index}`;
  const cached = await env.ANGEL_CACHE.get(cacheKey, "json");
  if (Array.isArray(cached)) return cached;

  // One instrument-master download warms all six index caches instead of
  // downloading and parsing the ~40 MB master separately for every index.
  const res = await fetch(MASTER_URL);
  if (!res.ok) throw new Error("Angel One instrument master unavailable");
  const master = await res.json();
  const indexByName = new Map(
    Object.entries(PRICE_ACTION_MASTER_NAMES).map(([key, name]) => [normalize(name), key])
  );
  const contractsByIndex = Object.fromEntries(
    Object.keys(PRICE_ACTION_MASTER_NAMES).map(key => [key, []])
  );

  for (const item of master) {
    if (!item || item.instrumenttype !== "OPTIDX" ||
        !["NFO", "BFO"].includes(String(item.exch_seg || "").toUpperCase()) ||
        !item.expiry || !item.strike || !item.symbol || !item.token) continue;

    const targetIndex = indexByName.get(normalize(item.name));
    if (!targetIndex) continue;

    const expiry = angelExpiryIso(item.expiry);
    const strike = Number(item.strike) / 100;
    const symbol = String(item.symbol);
    const optionType = symbol.endsWith("CE") ? "CE" : symbol.endsWith("PE") ? "PE" : null;
    if (!expiry || !Number.isFinite(strike) || !optionType) continue;

    contractsByIndex[targetIndex].push({
      exchange: item.exch_seg,
      token: String(item.token),
      symbol,
      expiry,
      strike,
      optionType
    });
  }

  for (const [targetIndex, contracts] of Object.entries(contractsByIndex)) {
    await safeKvPut(env.ANGEL_CACHE, 
      `pa-contracts:${targetIndex}`,
      JSON.stringify(contracts),
      { expirationTtl: 3600 }
    );
  }

  return contractsByIndex[index] || [];
}
async function ingestPriceActionContract(env, request, contract, index, tradeDate, timeframe) {
  const jwt = await getAngelSession(env, request);
  const interval = timeframe === "1m" ? "ONE_MINUTE" : "FIVE_MINUTE";
  const fromdate = angelDateTime(tradeDate), todate = `${tradeDate} 23:59`;
  const res = await fetch(`${ANGEL_BASE}/rest/secure/angelbroking/historical/v1/getCandleData`, {
    method:"POST", headers:angelHeaders(env,request,jwt),
    body:JSON.stringify({exchange:contract.exchange,symboltoken:contract.token,interval,fromdate,todate})
  });
  const payload = await readAngelJson(res, "historical candles");
  if (!res.ok || payload.status !== true || !Array.isArray(payload.data)) {
    throw new Error(payload.message || `Angel One historical candles unavailable for ${contract.symbol}`);
  }
  const statements = payload.data.map(row => {
    const candleDate = dateKeyFromCandle(row[0]);
    if (candleDate !== tradeDate) return null;
    const stamp = new Date(row[0]);
    const candleTime = new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Kolkata",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).format(stamp);
    const values = row.slice(1,6).map(Number);
    if (values.slice(0,4).some(v=>!Number.isFinite(v))) return null;
    return env.PAPER_DB.prepare(`INSERT INTO price_action_candles
      (underlying,trade_date,expiry_date,timeframe,option_type,strike_price,candle_time,open,high,low,close,volume,source)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)
      ON CONFLICT(underlying,expiry_date,trade_date,timeframe,option_type,strike_price,candle_time)
      DO NOTHING`)
      .bind(index,tradeDate,contract.expiry,timeframe,contract.optionType,contract.strike,candleTime,...values.slice(0,4),Number(values[4]||0),"ANGEL_ONE_SMARTAPI");
  }).filter(Boolean);
  if (statements.length) await env.PAPER_DB.batch(statements);
  return statements.length;
}


async function ingestPriceActionIndex(env, request, index, tradeDate, timeframe) {
  const master = await getInstrumentMaster(env, [index]);
  const instrument = master[0];
  if (!instrument) throw new Error(`Index instrument token not found for ${index}`);
  const interval = timeframe === "1m" ? "ONE_MINUTE" : "FIVE_MINUTE";
  const jwt = await getAngelSession(env, request);
  const res = await fetch(`${ANGEL_BASE}/rest/secure/angelbroking/historical/v1/getCandleData`, {
    method: "POST", headers: angelHeaders(env, request, jwt),
    body: JSON.stringify({ exchange: instrument.exch_seg, symboltoken: String(instrument.token), interval, fromdate: angelDateTime(tradeDate), todate: `${tradeDate} 23:59` })
  });
  const payload = await readAngelJson(res, "index historical candles");
  if (!res.ok || payload.status !== true || !Array.isArray(payload.data)) throw new Error(payload.message || `Index candles unavailable for ${index}`);
  const statements = payload.data.map(row => {
    if (dateKeyFromCandle(row[0]) !== tradeDate) return null;
    const stamp = new Date(row[0]);
    const candleTime = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(stamp);
    const values = row.slice(1, 6).map(Number);
    if (values.slice(0, 4).some(v => !Number.isFinite(v))) return null;
    return env.PAPER_DB.prepare(`INSERT INTO price_action_index_candles
      (underlying,trade_date,timeframe,candle_time,open,high,low,close,volume,source)
      VALUES (?,?,?,?,?,?,?,?,?,?)
      ON CONFLICT(underlying,trade_date,timeframe,candle_time)
      DO NOTHING`)
      .bind(index, tradeDate, timeframe, candleTime, ...values.slice(0, 4), Number(values[4] || 0), "ANGEL_ONE_SMARTAPI");
  }).filter(Boolean);
  if (statements.length) await env.PAPER_DB.batch(statements);
  return statements.length;
}


const PRICE_ACTION_PHASES = [
  {id:"P1",name:"Phase 1",start:"09:30",end:"09:45"},
  {id:"P2",name:"Phase 2",start:"09:45",end:"10:05"},
  {id:"P3",name:"Phase 3",start:"10:05",end:"12:00"},
  {id:"P4",name:"Phase 4",start:"12:00",end:"14:00"},
  {id:"P5",name:"Phase 5",start:"14:00",end:"14:30"},
  {id:"P6",name:"Phase 6",start:"14:45",end:"15:05"},
  {id:"P7",name:"Phase 7",start:"14:55",end:"15:35"}
];

async function seedPriceActionPhaseQueue(env, index, tradeDate) {
  const contracts = await getPriceActionContracts(env, index);
  const expiry = [...new Set(contracts.map(x=>x.expiry).filter(x=>x>=tradeDate))].sort()[0];
  if (!expiry) return 0;
  const saved = await env.PAPER_DB.prepare("SELECT COUNT(*) AS n FROM price_action_phase_selections WHERE underlying=? AND trade_date=? AND expiry_date=?").bind(index,tradeDate,expiry).first();
  if (Number(saved?.n||0) >= PRICE_ACTION_PHASES.length) return 0;
  const indexRows = await env.PAPER_DB.prepare("SELECT candle_time,open FROM price_action_index_candles WHERE underlying=? AND trade_date=? AND timeframe='1m' ORDER BY candle_time ASC").bind(index,tradeDate).all();
  const byTime = new Map((indexRows.results||[]).map(x=>[x.candle_time,Number(x.open)]));
  const expiryContracts = contracts.filter(x=>x.expiry===expiry);
  const strikes = [...new Set(expiryContracts.map(x=>Number(x.strike)).filter(Number.isFinite))].sort((a,b)=>a-b);
  if (!strikes.length) return 0;
  let queued = 0;
  for (const phase of PRICE_ACTION_PHASES) {
    const referenceOpen = byTime.get(phase.start);
    if (!Number.isFinite(referenceOpen) || referenceOpen<=0) continue;
    const atmStrike = strikes.reduce((best,value)=>Math.abs(value-referenceOpen)<Math.abs(best-referenceOpen)?value:best,strikes[0]);
    const ce = expiryContracts.filter(x=>x.optionType==="CE").reduce((best,x)=>!best||Math.abs(Number(x.strike)-(atmStrike+85))<Math.abs(Number(best.strike)-(atmStrike+85))?x:best,null);
    const pe = expiryContracts.filter(x=>x.optionType==="PE").reduce((best,x)=>!best||Math.abs(Number(x.strike)-(atmStrike-85))<Math.abs(Number(best.strike)-(atmStrike-85))?x:best,null);
    if (!ce || !pe) continue;
    await env.PAPER_DB.prepare("INSERT OR IGNORE INTO price_action_phase_selections (underlying,trade_date,expiry_date,phase_id,phase_name,start_time,end_time,reference_index_open,atm_strike,ce_strike,pe_strike,ce_symbol,pe_symbol,ce_exchange,pe_exchange,ce_token,pe_token,source) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,'ANGEL_ONE_SMARTAPI')")
      .bind(index,tradeDate,expiry,phase.id,phase.name,phase.start,phase.end,referenceOpen,atmStrike,Number(ce.strike),Number(pe.strike),ce.symbol,pe.symbol,ce.exchange,pe.exchange,ce.token,pe.token).run();
    for (const contract of [ce,pe]) for (const timeframe of ["1m","5m"]) {
      const result = await env.PAPER_DB.prepare("INSERT OR IGNORE INTO price_action_ingestion_queue (underlying,expiry_date,trade_date,timeframe,option_type,strike_price,contract_symbol,exchange,symbol_token,status) VALUES (?,?,?,?,?,?,?,?,?,'PENDING')")
        .bind(index,expiry,tradeDate,timeframe,contract.optionType,contract.strike,contract.symbol,contract.exchange,contract.token).run();
      if (Number(result.meta?.changes||0)>0) queued++;
    }
  }
  return queued;
}

async function getPriceActionPhaseArchive(env,index,date,timeframe,expiryFilter) {
  const selection = await env.PAPER_DB.prepare("SELECT * FROM price_action_phase_selections WHERE underlying=? AND trade_date=? AND (?='ALL' OR expiry_date=?) ORDER BY phase_id ASC").bind(index,date,expiryFilter,expiryFilter).all();
  const phases = [];
  for (const phase of selection.results||[]) {
    const indexRows = await env.PAPER_DB.prepare("SELECT candle_time,open,high,low,close,volume FROM price_action_index_candles WHERE underlying=? AND trade_date=? AND timeframe=? AND candle_time>=? AND candle_time<=? ORDER BY candle_time ASC").bind(index,date,timeframe,phase.start_time,phase.end_time).all();
    const optionRows = await env.PAPER_DB.prepare("SELECT option_type,strike_price,candle_time,open,high,low,close,volume FROM price_action_candles WHERE underlying=? AND trade_date=? AND expiry_date=? AND timeframe=? AND ((option_type='CE' AND strike_price=?) OR (option_type='PE' AND strike_price=?)) AND candle_time>=? AND candle_time<=? ORDER BY candle_time ASC,option_type ASC")
      .bind(index,date,phase.expiry_date,timeframe,phase.ce_strike,phase.pe_strike,phase.start_time,phase.end_time).all();
    phases.push({...phase,indexCandles:indexRows.results||[],optionCandles:optionRows.results||[]});
  }
  return phases;
}

async function getPriceActionATMWindow(env, index, tradeDate) {
  const contracts = await getPriceActionContracts(env, index);
  const currentExpiry = [...new Set(contracts.map(x => x.expiry).filter(x => x >= tradeDate))].sort()[0];
  if (!currentExpiry) return { currentExpiry: null, strikes: [], contracts: [] };
  const latestIndex = await env.PAPER_DB.prepare(`SELECT close FROM price_action_index_candles
    WHERE underlying=? AND trade_date=? AND timeframe='1m' ORDER BY candle_time DESC LIMIT 1`)
    .bind(index, tradeDate).first();
  const reference = Number(latestIndex?.close) || 0;
  const expiryContracts = contracts.filter(x => x.expiry === currentExpiry);
  const allStrikes = [...new Set(expiryContracts.map(x => Number(x.strike)).filter(Number.isFinite))].sort((a,b) => a-b);
  if (!allStrikes.length) return { currentExpiry, strikes: [], contracts: [] };
  let atmIndex = Math.floor(allStrikes.length / 2);
  if (reference > 0) {
    for (let i = 1; i < allStrikes.length; i++) {
      if (Math.abs(allStrikes[i] - reference) < Math.abs(allStrikes[atmIndex] - reference)) atmIndex = i;
    }
  }
  // Free-tier archive scope: one ATM strike for CE and one ATM strike for PE.
  // Both are stored at 1m and 5m; no 41-strike automatic fan-out.
  const atmStrike = allStrikes[atmIndex];
  const atmContracts = expiryContracts.filter(x => Number(x.strike) === atmStrike && ["CE","PE"].includes(x.optionType));
  return { currentExpiry, strikes: [atmStrike], contracts: atmContracts };
}

async function seedPriceActionQueue(env, index, tradeDate) {
  const window = await getPriceActionATMWindow(env, index, tradeDate);
  if (!window.currentExpiry) return 0;
  const statements = [];
  for (const optionType of ["CE", "PE"]) {
    const contract = window.contracts.find(x => x.optionType === optionType);
    if (!contract) continue;
    for (const timeframe of ["1m", "5m"]) {
      statements.push(env.PAPER_DB.prepare(`INSERT OR IGNORE INTO price_action_ingestion_queue
        (underlying,expiry_date,trade_date,timeframe,option_type,strike_price,contract_symbol,exchange,symbol_token,status)
        VALUES (?,?,?,?,?,?,?,?,?,'PENDING')`)
        .bind(index, contract.expiry, tradeDate, timeframe, optionType, contract.strike, contract.symbol, contract.exchange, contract.token));
    }
  }
  if (statements.length) await env.PAPER_DB.batch(statements);
  return statements.length;
}

function isD1WriteLimit(message) {
  return /D1_ERROR:.*row write limit|exceeded D1's free tier daily row write limit|row write limit/i.test(String(message || ""));
}

async function pausePriceActionUntilD1Reset(env, reason) {
  const now = new Date();
  const resetAt = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
  const ttl = Math.max(60, Math.ceil((resetAt - now.getTime()) / 1000));
  await safeKvPut(env.ANGEL_CACHE, "price-action-d1-write-cooldown", JSON.stringify({
    until: resetAt, reason: String(reason || "D1 daily row write limit reached").slice(0, 180)
  }), { expirationTtl: ttl });
}

async function runPriceActionIngestion(env) {
  if (!env.PAPER_DB || !env.ANGEL_CACHE) return;
  const request = new Request("https://blackswan-market-api.blackswantutorials.workers.dev/");
  const tradeDate = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
  const indices = ["NIFTY50", "SENSEX"];
  const isRateLimit = message => /HTTP 403|HTTP 429|rate.?limit|access rate|too many requests|exceeding access rate/i.test(String(message || ""));

  // Respect Angel One cooldown before doing any D1 or historical API work.
  const cooldown = await env.ANGEL_CACHE.get("price-action-api-cooldown", "json");
  if (Number(cooldown?.until || 0) > Date.now()) return;
  const d1Cooldown = await env.ANGEL_CACHE.get("price-action-d1-write-cooldown", "json");
  if (Number(d1Cooldown?.until || 0) > Date.now()) return;

  // Refresh index candles throughout the session. A single saved candle does not
  // mean that an index/timeframe is complete; keep updating until the latest
  // candle is fresh, then finalize partial sessions after the market closes.
  const localClockParts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", hourCycle: "h23"
  }).formatToParts(new Date());
  const localHour = Number(localClockParts.find(part => part.type === "hour")?.value || 0);
  const localMinute = Number(localClockParts.find(part => part.type === "minute")?.value || 0);
  const minuteOfDay = localHour * 60 + localMinute;
  const marketSessionOpen = minuteOfDay >= 9 * 60 + 15 && minuteOfDay <= 15 * 60 + 30;
  const afterMarketClose = minuteOfDay > 15 * 60 + 30;

  const coverage = await env.PAPER_DB.prepare(
    `SELECT underlying, timeframe, COUNT(*) AS candle_count, MAX(candle_time) AS last_candle_time
     FROM price_action_index_candles WHERE trade_date=?
     GROUP BY underlying, timeframe`
  ).bind(tradeDate).all();
  const coverageByPair = new Map(
    (coverage.results || []).map(row => [`${row.underlying}:${row.timeframe}`, row])
  );
  const allPairs = indices.flatMap(index =>
    ["1m", "5m"].map(timeframe => ({ index, timeframe }))
  );
  const stalePairs = allPairs.filter(pair => {
    const row = coverageByPair.get(`${pair.index}:${pair.timeframe}`);
    if (!row) return marketSessionOpen || afterMarketClose;
    const [hour, minute] = String(row.last_candle_time || "00:00").split(":").map(Number);
    const lastMinute = hour * 60 + minute;
    if (marketSessionOpen) {
      const freshnessMinutes = pair.timeframe === "1m" ? 3 : 8;
      return minuteOfDay - lastMinute >= freshnessMinutes;
    }
    if (afterMarketClose) {
      const minimumRows = pair.timeframe === "1m" ? 250 : 45;
      const expectedLastMinute = pair.timeframe === "1m" ? 15 * 60 + 25 : 15 * 60 + 25;
      return Number(row.candle_count || 0) < minimumRows || lastMinute < expectedLastMinute;
    }
    return false;
  });

  // One index/timeframe history request per cron tick keeps Angel One usage
  // controlled while ensuring partial intraday responses are refreshed.
  const stalePairKeys = new Set(stalePairs.map(pair => `${pair.index}:${pair.timeframe}`));
  // Derive the round-robin cursor from the IST clock; avoid a KV write on every cron tick.
  const cursor = minuteOfDay % allPairs.length;
  let selectedPair = null;
  for (let offset = 0; offset < allPairs.length; offset++) {
    const pairIndex = (cursor + offset) % allPairs.length;
    const candidate = allPairs[pairIndex];
    const pairKey = `${candidate.index}:${candidate.timeframe}`;
    if (!stalePairKeys.has(pairKey)) continue;
    const key = `${pairKey}:${tradeDate}`;
    const noDataKey = `price-action-index-no-data:${key}`;
    if (!marketSessionOpen && !coverageByPair.has(pairKey) &&
        await env.ANGEL_CACHE.get(noDataKey)) continue;
    selectedPair = { ...candidate, noDataKey };
    break;
  }

  if (selectedPair) {
    try {
      const saved = await ingestPriceActionIndex(env, request, selectedPair.index, tradeDate, selectedPair.timeframe);
      if (saved > 0) await env.ANGEL_CACHE.delete(selectedPair.noDataKey);
      else if (afterMarketClose) {
        await safeKvPut(env.ANGEL_CACHE, selectedPair.noDataKey, "1", { expirationTtl: 86400 });
      }
      await safeKvPut(env.ANGEL_CACHE, "price-action-last-index-refresh", JSON.stringify({
        at: new Date().toISOString(), index: selectedPair.index,
        timeframe: selectedPair.timeframe, rowsSaved: saved, outcome: "success"
      }), { expirationTtl: 86400 });
      console.log("Price Action index refreshed:", selectedPair.index, selectedPair.timeframe, saved);
    } catch (error) {
      await safeKvPut(env.ANGEL_CACHE, "price-action-last-index-refresh", JSON.stringify({
        at: new Date().toISOString(), index: selectedPair.index,
        timeframe: selectedPair.timeframe, outcome: "failed",
        reason: String(error.message || error).slice(0, 160)
      }), { expirationTtl: 86400 });
      console.log("Price Action index refresh failed:", selectedPair.index, selectedPair.timeframe, error.message || error);
      if (isD1WriteLimit(error.message)) {
        await pausePriceActionUntilD1Reset(env, error.message);
        return;
      }
      if (isRateLimit(error.message)) {
        await safeKvPut(env.ANGEL_CACHE, 
          "price-action-api-cooldown",
          JSON.stringify({ until: Date.now() + 900000, reason: String(error.message).slice(0, 180) }),
          { expirationTtl: 960 }
        );
        return;
      }
    }
  }

  // Seed the selected underlying's ATM CE and PE contracts for both timeframes.
  // This function previously existed but was never called, leaving scheduled
  // ingestion without an initial option-candle queue.
  // Rotate one underlying per cron tick to stay within Angel One and D1 free-tier limits.
  const phaseCursor = minuteOfDay % indices.length;
  const phaseIndex = indices[phaseCursor];
  try {
    const seeded = await seedPriceActionQueue(env, phaseIndex, tradeDate);
    if (seeded > 0) {
      console.log("Price Action ATM option queue seeded:", phaseIndex, seeded);
    }
  } catch (error) {
    console.log("Price Action ATM option queue seed failed:", phaseIndex, error.message || error);
    if (isD1WriteLimit(error.message)) {
      await pausePriceActionUntilD1Reset(env, error.message);
      return;
    }
  }
  try {
    await seedPriceActionPhaseQueue(env, phaseIndex, tradeDate);
  } catch (error) {
    console.log("Price Action phase queue seed failed:", phaseIndex, error.message || error);
    if (isD1WriteLimit(error.message)) {
      await pausePriceActionUntilD1Reset(env, error.message);
      return;
    }
  }

  // Run queue maintenance periodically instead of issuing two UPDATE statements
  // on every cron invocation.
  const maintenanceTick = minuteOfDay % 30;

  if (maintenanceTick % 10 === 0) {
    await env.PAPER_DB.prepare(`UPDATE price_action_ingestion_queue
      SET status='PENDING', updated_at=CURRENT_TIMESTAMP
      WHERE status='PROCESSING' AND updated_at <= datetime('now','-10 minutes')`).run();
  }

  if (maintenanceTick % 15 === 0) {
    await env.PAPER_DB.prepare(`UPDATE price_action_ingestion_queue
      SET status='PENDING', attempts=0, updated_at=CURRENT_TIMESTAMP
      WHERE status='FAILED'
        AND updated_at <= datetime('now','-60 minutes')
        AND (LOWER(message) LIKE '%403%' OR LOWER(message) LIKE '%429%'
          OR LOWER(message) LIKE '%rate limit%' OR LOWER(message) LIKE '%access rate%'
          OR LOWER(message) LIKE '%too many requests%')`).run();
  }

  // Drain oldest pending dates first; yesterday's work is never skipped when the date rolls over.
  // Drain a small batch of manual selections per scheduled tick. A CE+PE
  // selection creates four jobs (1m/5m); processing one job per five-minute
  // cron made a single selection take ~20 minutes. Keep requests sequential
  // and spaced to stay conservative with Angel One historical API limits.
  for (let batchIndex = 0; batchIndex < 4; batchIndex++) {
    const job = await env.PAPER_DB.prepare(`SELECT id,underlying,expiry_date,trade_date,timeframe,
        option_type,strike_price,contract_symbol,exchange,symbol_token
      FROM price_action_ingestion_queue
      WHERE status='PENDING'
      ORDER BY CASE WHEN message='MANUAL' THEN 0 ELSE 1 END, trade_date ASC, id ASC
      LIMIT 1`).first();
    if (!job) break;

    await env.PAPER_DB.prepare(`UPDATE price_action_ingestion_queue
      SET status='PROCESSING',attempts=attempts+1,updated_at=CURRENT_TIMESTAMP WHERE id=?`).bind(job.id).run();

    try {
      let exchange = job.exchange;
      let token = job.symbol_token;

      // Legacy rows may not have identifiers. Recover them while the contract is still in Angel One's master.
      if (!exchange || !token) {
        const contracts = await getPriceActionContracts(env, job.underlying);
        const found = contracts.find(x => x.symbol === job.contract_symbol && x.expiry === job.expiry_date);
        if (!found) throw new Error("Contract token was not archived before expiry; Angel One no longer lists this queued contract.");
        exchange = found.exchange;
        token = found.token;
        await env.PAPER_DB.prepare(`UPDATE price_action_ingestion_queue
          SET exchange=?,symbol_token=? WHERE id=?`).bind(exchange, token, job.id).run();
      }

      const contract = {
        exchange, token, symbol: job.contract_symbol, expiry: job.expiry_date,
        strike: Number(job.strike_price), optionType: job.option_type
      };
      const saved = await ingestPriceActionContract(env, request, contract, job.underlying, job.trade_date, job.timeframe);
      await env.PAPER_DB.prepare(`UPDATE price_action_ingestion_queue
        SET status='DONE',rows_saved=?,message=NULL,updated_at=CURRENT_TIMESTAMP WHERE id=?`).bind(saved, job.id).run();
      console.log("Price Action option candles archived:", job.underlying, job.trade_date, job.expiry_date, job.option_type, job.strike_price, job.timeframe, saved);
    } catch (error) {
      const message = String(error.message || error).slice(0, 500);
      if (isD1WriteLimit(message)) {
        await pausePriceActionUntilD1Reset(env, message);
        console.log("Price Action ingestion paused until D1 daily reset:", message.slice(0, 160));
        return;
      }
      if (isRateLimit(message)) {
        await env.PAPER_DB.prepare(`UPDATE price_action_ingestion_queue
          SET status='FAILED',message=?,updated_at=CURRENT_TIMESTAMP WHERE id=?`).bind(message, job.id).run();
        await safeKvPut(env.ANGEL_CACHE,
          "price-action-api-cooldown",
          JSON.stringify({ until: Date.now() + 900000, reason: message.slice(0, 180) }),
          { expirationTtl: 960 }
        );
        return;
      }
      await env.PAPER_DB.prepare(`UPDATE price_action_ingestion_queue
        SET status=CASE WHEN attempts>=3 THEN 'FAILED' ELSE 'PENDING' END,
            message=?,updated_at=CURRENT_TIMESTAMP WHERE id=?`).bind(message, job.id).run();
      // Avoid retrying the same transiently failing job four times in one tick.
      break;
    }

    if (batchIndex < 3) await new Promise(resolve => setTimeout(resolve, 1100));
  }
}
const PRICE_ACTION_INDICES = new Set(["NIFTY50","SENSEX"]);
async function priceActionApi(request, env, headers) {
  if (!env.PAPER_DB) return response({success:false,message:"PAPER_DB D1 binding missing"},500,headers);
  const url = new URL(request.url);
  const index = String(url.searchParams.get("index") || "NIFTY50").toUpperCase().replace(/[^A-Z0-9]/g,"");
  const date = url.searchParams.get("date") || new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata"}).format(new Date());
  const expiry = url.searchParams.get("expiry") || "ALL";
  const optionType = String(url.searchParams.get("type") || "CE").toUpperCase();
  const timeframe = String(url.searchParams.get("timeframe") || "1m").toLowerCase();
  const strike = url.searchParams.get("strike") || "ALL";
  if (!PRICE_ACTION_INDICES.has(index)) return response({success:false,message:"Unsupported index"},400,headers);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return response({success:false,message:"Invalid trading date"},400,headers);
  if (!["CE","PE"].includes(optionType)) return response({success:false,message:"Call type must be CE or PE"},400,headers);
  if (!["1m","5m"].includes(timeframe)) return response({success:false,message:"Timeframe must be 1m or 5m"},400,headers);
  if (request.method === "POST" && url.pathname === "/api/price-action/archive-selection") {
    if (!env.ANGEL_CACHE) return response({success:false,message:"ANGEL_CACHE KV binding missing"},500,headers);
    let body;
    try { body = await request.json(); } catch { return response({success:false,message:"Invalid JSON body"},400,headers); }
    const selectedIndex = String(body.index || "").toUpperCase();
    const tradeDate = String(body.date || "");
    const selectedExpiry = String(body.expiry || "");
    if (!PRICE_ACTION_INDICES.has(selectedIndex) || !/^\d{4}-\d{2}-\d{2}$/.test(tradeDate) || !/^\d{4}-\d{2}-\d{2}$/.test(selectedExpiry)) {
      return response({success:false,message:"Valid index, trading date and expiry are required"},400,headers);
    }
    const today = new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata"}).format(new Date());
    if (tradeDate > today || selectedExpiry < tradeDate) return response({success:false,message:"Trading date or expiry is invalid"},400,headers);
    const autoQueue = body.auto === true;
    const strikes = { CE:Number(body.ceStrike), PE:Number(body.peStrike) };
    let selectedTypes = ["CE","PE"].filter(type => body[type === "CE" ? "ceStrike" : "peStrike"] !== undefined && body[type === "CE" ? "ceStrike" : "peStrike"] !== null && body[type === "CE" ? "ceStrike" : "peStrike"] !== "");
    if (!autoQueue && (!selectedTypes.length || selectedTypes.some(type => !Number.isFinite(strikes[type]) || strikes[type] <= 0))) {
      return response({success:false,message:"Choose at least one valid CE or PE strike price"},400,headers);
    }
    try {
      const contracts = await getPriceActionContracts(env,selectedIndex);
      if (autoQueue) {
        const expiryContracts = contracts.filter(x=>x.expiry===selectedExpiry);
        const availableStrikes = [...new Set(expiryContracts.map(x=>Number(x.strike)).filter(x=>Number.isFinite(x)&&x>0))].sort((a,b)=>a-b);
        if (!availableStrikes.length) return response({success:false,message:"This expiry is no longer available in Angel One's instrument master. Only previously archived candles can be shown."},404,headers);
        const indexReference = await env.PAPER_DB.prepare("SELECT close FROM price_action_index_candles WHERE underlying=? AND trade_date=? AND timeframe='1m' ORDER BY candle_time DESC LIMIT 1").bind(selectedIndex,tradeDate).first();
        const reference = Number(indexReference?.close)||0;
        let atmStrike = availableStrikes[Math.floor(availableStrikes.length/2)];
        if (reference>0) atmStrike = availableStrikes.reduce((best,value)=>Math.abs(value-reference)<Math.abs(best-reference)?value:best,atmStrike);
        strikes.CE = atmStrike; strikes.PE = atmStrike; selectedTypes = ["CE","PE"];
      }
      const statements = [];
      const queuedStrikes = {};
      for (const type of selectedTypes) {
        const contract = contracts.find(x=>x.expiry===selectedExpiry && x.optionType===type && Number(x.strike)===strikes[type]);
        if (!contract) return response({success:false,message:type+" contract is not available in the current Angel One instrument master"},404,headers);
        queuedStrikes[type] = Number(contract.strike);
        for (const tf of ["1m","5m"]) {
          if (autoQueue) {
            // Re-open stale automatic jobs that completed without saving candles,
            // or failed earlier. Preserve successful DONE jobs and active jobs.
            statements.push(env.PAPER_DB.prepare(`UPDATE price_action_ingestion_queue
              SET status='PENDING',attempts=0,rows_saved=0,message='AUTO',updated_at=CURRENT_TIMESTAMP
              WHERE underlying=? AND expiry_date=? AND trade_date=? AND timeframe=?
                AND option_type=? AND strike_price=?
                AND (status='FAILED' OR (status='DONE' AND COALESCE(rows_saved,0)=0))`)
              .bind(selectedIndex,selectedExpiry,tradeDate,tf,type,contract.strike));
          }
          statements.push(env.PAPER_DB.prepare(`INSERT OR IGNORE INTO price_action_ingestion_queue
            (underlying,expiry_date,trade_date,timeframe,option_type,strike_price,contract_symbol,exchange,symbol_token,status,message)
            VALUES (?,?,?,?,?,?,?,?,?,'PENDING',?)`)
            .bind(selectedIndex,selectedExpiry,tradeDate,tf,type,contract.strike,contract.symbol,contract.exchange,contract.token,autoQueue?"AUTO":"MANUAL"));
        }
      }
      await env.PAPER_DB.batch(statements);
      return response({success:true,message:autoQueue?"ATM CE and PE contracts queued for 1m and 5m historical archiving":"Selected "+selectedTypes.join(" and ")+" contract(s) queued for 1m and 5m historical archiving",queued:statements.length,index:selectedIndex,date:tradeDate,expiry:selectedExpiry,strikes:queuedStrikes,automatic:autoQueue},200,headers);
    } catch(error) {
      return response({success:false,message:error.message||"Could not queue selected contracts"},500,headers);
    }
  }
  try {
    if (url.pathname === "/api/price-action/expiries") {
      if (!env.ANGEL_CACHE) throw new Error("ANGEL_CACHE KV binding missing");
      const contracts = await getPriceActionContracts(env,index);
      const today = new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata"}).format(new Date());
      // Keep only the nearest active/upcoming expiry from the live master.
      // Older expiries are sourced from actual archived D1 candle records only.
      const liveExpiryDates = [...new Set(contracts.map(x=>x.expiry).filter(x=>/^\d{4}-\d{2}-\d{2}$/.test(x) && x >= today))].sort();
      const currentExpiry = liveExpiryDates[0] || null;
      const historyResult = await env.PAPER_DB.prepare(
        "SELECT DISTINCT expiry_date FROM price_action_candles WHERE underlying = ? AND expiry_date IS NOT NULL AND expiry_date < ? ORDER BY expiry_date DESC LIMIT 500"
      ).bind(index,today).all();
      const previousExpiryDates = [...new Set((historyResult.results || []).map(x=>x.expiry_date).filter(x=>/^\d{4}-\d{2}-\d{2}$/.test(x)))].sort().reverse();
      const expiryDates = [...new Set([...(currentExpiry ? [currentExpiry] : []), ...previousExpiryDates])];
      const weeklyExpiryIndices = new Set(["NIFTY50","SENSEX"]);
      const weeklyDay = index === "NIFTY50" ? 2 : index === "SENSEX" ? 4 : null;
      const lastExpiryByMonth = new Map();
      for (const d of expiryDates) {
        const month = d.slice(0,7);
        if (!lastExpiryByMonth.has(month) || d > lastExpiryByMonth.get(month)) lastExpiryByMonth.set(month,d);
      }
      const expiryTypes = Object.fromEntries(expiryDates.map(d => {
        const weekday = new Date(d + "T12:00:00Z").getUTCDay();
        const isMonthly = !weeklyExpiryIndices.has(index) || lastExpiryByMonth.get(d.slice(0,7)) === d;
        return [d, isMonthly ? "MONTHLY" : "WEEKLY"];
      }));
      const expirySchedule = {
        exchange: ["SENSEX","BANKEX"].includes(index) ? "BSE" : "NSE",
        weeklyAvailable: weeklyExpiryIndices.has(index),
        weeklyDay: index === "NIFTY50" ? "Tuesday" : index === "SENSEX" ? "Thursday" : null,
        monthlyDay: ["SENSEX","BANKEX"].includes(index) ? "Last Thursday" : "Last Tuesday"
      };
      const dateResult = await env.PAPER_DB.prepare(
        "SELECT DISTINCT trade_date FROM price_action_candles WHERE underlying = ? AND (? = 'ALL' OR expiry_date = ?) ORDER BY trade_date DESC LIMIT 1000"
      ).bind(index, expiry, expiry).all();
      const archivedDates = (dateResult.results || []).map(x => x.trade_date);
      const expiryLimit = expiry === "ALL" ? null : expiry;
      const candidateDates = recentWeekdayDates(60).filter(x => !expiryLimit || x <= expiryLimit);
      const tradeDates = [...new Set([...archivedDates, ...candidateDates])].sort().reverse();
      return response({success:true,index,currentExpiry,expiries:expiryDates,expiryTypes,expirySchedule,tradeDates,archivedDates,contractCount:contracts.length,previousExpiryCount:previousExpiryDates.length,source:"Nearest active expiry from Angel One master + previous expiries with archived D1 candles only"},200,headers);
    }
    if (url.pathname === "/api/price-action/contracts") {
      if (!env.ANGEL_CACHE) throw new Error("ANGEL_CACHE KV binding missing");
      const contracts = await getPriceActionContracts(env,index);
      const selected = expiry === "ALL" ? contracts : contracts.filter(x=>x.expiry===expiry);
      return response({success:true,index,expiry,strikes:[...new Set(selected.map(x=>x.strike))].sort((a,b)=>a-b),contractCount:selected.length,source:"Angel One instrument master"},200,headers);
    }
    if (url.pathname === "/api/price-action/phases") {
      const phaseTimeframe = String(url.searchParams.get("timeframe") || "5m").toLowerCase();
      if (!["1m","5m"].includes(phaseTimeframe)) return response({success:false,message:"Timeframe must be 1m or 5m"},400,headers);
      const phases = await getPriceActionPhaseArchive(env,index,date,phaseTimeframe,expiry);
      return response({success:true,index,date,expiry,timeframe:phaseTimeframe,atmBasis:"INDEX phase-start 1-minute candle OPEN",ceOffset:85,peOffset:-85,phases,count:phases.length,source:"Actual Cloudflare D1 archived candles only; missing candles are not generated"},200,headers);
    }
    if (url.pathname === "/api/price-action/index-candles") {
      const result = await env.PAPER_DB.prepare("SELECT underlying,trade_date,timeframe,candle_time,open,high,low,close,volume,source FROM price_action_index_candles WHERE underlying=? AND trade_date=? AND timeframe=? ORDER BY candle_time ASC LIMIT 1000")
        .bind(index,date,timeframe).all();
      return response({success:true,index,date,timeframe,rows:result.results||[],count:(result.results||[]).length,source:"Cloudflare D1 index archive"},200,headers);
    }
    if (url.pathname === "/api/price-action/queue-status") {
      const result = await env.PAPER_DB.prepare("SELECT status,COUNT(*) AS jobs,COALESCE(SUM(rows_saved),0) AS rows_saved,COALESCE(SUM(attempts),0) AS total_attempts FROM price_action_ingestion_queue WHERE underlying=? AND trade_date=? GROUP BY status")
        .bind(index,date).all();
      const failures = await env.PAPER_DB.prepare("SELECT contract_symbol,timeframe,option_type,strike_price,attempts,message,updated_at FROM price_action_ingestion_queue WHERE underlying=? AND trade_date=? AND status='FAILED' ORDER BY updated_at DESC LIMIT 10")
        .bind(index,date).all();
      const recent = await env.PAPER_DB.prepare("SELECT contract_symbol,timeframe,option_type,strike_price,status,attempts,rows_saved,message,updated_at FROM price_action_ingestion_queue WHERE underlying=? AND trade_date=? ORDER BY updated_at DESC LIMIT 5")
        .bind(index,date).all();
      const [lastScheduledTick, lastIngestionRun, lastIndexRefresh, cooldown, d1Cooldown] = await Promise.all([
        env.ANGEL_CACHE.get("price-action-cron-last-fired", "json"),
        env.ANGEL_CACHE.get("price-action-last-ingestion-run", "json"),
        env.ANGEL_CACHE.get("price-action-last-index-refresh", "json"),
        env.ANGEL_CACHE.get("price-action-api-cooldown", "json"),
        env.ANGEL_CACHE.get("price-action-d1-write-cooldown", "json")
      ]);
      return response({
        success:true,index,date,queue:result.results||[],failures:failures.results||[],recent:recent.results||[],
        diagnostics:{
          lastScheduledTick,lastIngestionRun,lastIndexRefresh,
          cooldownActive:Number(cooldown?.until||0)>Date.now(),
          d1WriteLimitActive:Number(d1Cooldown?.until||0)>Date.now(),
          d1WriteLimitUntil:d1Cooldown?.until||null
        }
      },200,headers);
    }
    if (url.pathname === "/api/price-action/coverage") {
      const result = await env.PAPER_DB.prepare("SELECT timeframe, MIN(trade_date) AS first_date, MAX(trade_date) AS last_date, COUNT(*) AS candle_count, COUNT(DISTINCT expiry_date) AS expiry_count FROM price_action_candles WHERE underlying = ? GROUP BY timeframe ORDER BY timeframe").bind(index).all();
      return response({success:true,index,coverage:result.results||[],note:"Only candles actually stored in D1 are reported; unavailable historical data is not synthesized."},200,headers);
    }
    let sql = "SELECT underlying, trade_date, expiry_date, timeframe, option_type, strike_price, candle_time, open, high, low, close, volume, source FROM price_action_candles WHERE underlying = ? AND trade_date = ? AND timeframe = ? AND option_type = ?";
    const args = [index,date,timeframe,optionType];
    if (expiry !== "ALL") { sql += " AND expiry_date = ?"; args.push(expiry); }
    if (strike !== "ALL") { const n = Number(strike); if (!Number.isFinite(n)) return response({success:false,message:"Invalid strike price"},400,headers); sql += " AND strike_price = ?"; args.push(n); }
    sql += " ORDER BY strike_price ASC, candle_time ASC LIMIT 1500";
    if (!env.ANGEL_CACHE) throw new Error("ANGEL_CACHE KV binding missing");
    // Page reads must never call Angel One historical APIs directly.
    // All option-candle downloads are handled by the scheduled, rate-limited
    // ingestion queue; this endpoint serves only candles already archived in D1.
    const contracts = await getPriceActionContracts(env,index);
    const result = await env.PAPER_DB.prepare(sql).bind(...args).all();
    const rows = result.results || [];
    const selectedForExpiry = contracts.filter(x=>expiry==="ALL" || x.expiry===expiry);
    const strikes = [...new Set(selectedForExpiry.filter(x=>x.optionType===optionType).map(x=>x.strike))].sort((a,b)=>a-b);
    return response({success:true,index,date,expiry,timeframe,optionType,strike,rows,strikes,count:rows.length,source:"Cloudflare D1 archive + Angel One instrument master"},200,headers);
  } catch (error) {
    return response({success:false,message:error.message || "Price Action query failed",setupRequired:true},500,headers);
  }
}

export default {
  async fetch(request, env) {
    const headers = corsHeaders();
    if (request.method === "OPTIONS") return new Response(null, { headers });

    const url = new URL(request.url);
    const path = url.pathname;

    if (path === "/api/analysis/india-vix/backtest" && request.method === "GET") {
      try {
        const required = ["ANGEL_API_KEY", "ANGEL_CLIENT_CODE", "ANGEL_PIN", "ANGEL_TOTP_SECRET"];
        for (const name of required) {
          if (!env[name]) return response({ success: false, message: `Missing server secret: ${name}` }, 500, headers);
        }
        return await runIndiaVixBacktest(request, env, headers);
      } catch (error) {
        return response({ success: false, message: error.message || "India VIX backtest failed" }, 502, headers);
      }
    }

    if (path === "/api/option-greeks" && request.method === "GET") {
      try {
        const required = ["ANGEL_API_KEY", "ANGEL_CLIENT_CODE", "ANGEL_PIN", "ANGEL_TOTP_SECRET"];
        for (const name of required) if (!env[name]) return response({success:false,message:`Missing server secret: ${name}`},500,headers);
        return await optionGreeksApi(request,env,headers);
      } catch(error) { return response({success:false,message:error.message||"Option Greeks request failed"},502,headers); }
    }
    if (path === "/api/option-greeks/export" && request.method === "GET") {
      try { return await optionGreeksExportApi(request,env,headers); }
      catch(error) { return response({success:false,message:error.message||"Greeks export failed"},500,headers); }
    }
    if (path === "/api/option-chain" && request.method === "GET") {
      try {
        const required = ["ANGEL_API_KEY", "ANGEL_CLIENT_CODE", "ANGEL_PIN", "ANGEL_TOTP_SECRET"];
        for (const name of required) {
          if (!env[name]) return response({ success: false, message: `Missing server secret: ${name}` }, 500, headers);
        }
        return await optionChainApi(request, env, headers);
      } catch (error) {
        return response({ success: false, message: error.message || "Option Chain request failed" }, 502, headers);
      }
    }

    if (path.startsWith("/api/price-action/") && ["GET","POST"].includes(request.method)) {
      // Cache successful read-only Price Action responses at the Cloudflare edge.
      // This reduces repeated D1 row reads without consuming KV daily write quota.
      if (request.method === "GET" && typeof caches !== "undefined" && caches.default) {
        const cacheUrl = new URL(request.url);
        cacheUrl.searchParams.sort();
        const cacheKey = new Request(cacheUrl.toString(), request);
        const edgeCache = caches.default;
        const cached = await edgeCache.match(cacheKey);
        if (cached) {
          const body = await cached.json().catch(() => null);
          if (body?.success === true) return new Response(JSON.stringify(body), { status: 200, headers });
        }
        const result = await priceActionApi(request, env, headers);
        if (result.status === 200) {
          const body = await result.clone().json().catch(() => null);
          if (body && body.success === true) {
            const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
            const requestedDate = url.searchParams.get("date") || today;
            const isCurrentDay = requestedDate === today;
            const ttl = path.endsWith("/queue-status") ? 30
              : path.endsWith("/expiries") ? 3600
              : path.endsWith("/contracts") ? 3600
              : path.endsWith("/coverage") ? 3600
              : isCurrentDay ? 30 : 86400;
            await edgeCache.put(cacheKey, new Response(JSON.stringify(body), {
              status: 200,
              headers: { "Content-Type": "application/json", "Cache-Control": `public, max-age=${ttl}` }
            }));
          }
        }
        return result;
      }
      return await priceActionApi(request, env, headers);
    }

    if (path === "/api/market/quotes" && request.method === "GET") {
      try {
        const required = ["ANGEL_API_KEY", "ANGEL_CLIENT_CODE", "ANGEL_PIN", "ANGEL_TOTP_SECRET"];
        for (const name of required) {
          if (!env[name]) return response({ success: false, message: `Missing server secret: ${name}` }, 500, headers);
        }
        return await marketQuotes(request, env, headers);
      } catch (error) {
        return response({ success: false, message: error.message || "Market data request failed" }, 500, headers);
      }
    }

    if (path === "/api/paper/db-check" && request.method === "GET") {
      if (!env.ADMIN_TEST_TOKEN || request.headers.get("Authorization") !== `Bearer ${env.ADMIN_TEST_TOKEN}`) {
        return response({ success: false, message: "Unauthorized" }, 401, headers);
      }
      return await testPaperDatabase(env, headers);
    }

    if (request.method !== "POST") {
      return response({ success: false, message: "Method not allowed" }, 405, headers);
    }

    if (!env.ADMIN_TEST_TOKEN) {
      return response({ success: false, message: "Server security not configured" }, 500, headers);
    }
    if (request.headers.get("Authorization") !== `Bearer ${env.ADMIN_TEST_TOKEN}`) {
      return response({ success: false, message: "Unauthorized" }, 401, headers);
    }

    if (path === "/") {
      return response({ success: true, message: "Server security configured successfully" }, 200, headers);
    }

    if (path === "/angel-login") {
      try {
        await env.ANGEL_CACHE.delete("angel-session");
        await getAngelSession(env, request);
        return response({ success: true, message: "Angel One SmartAPI login successful" }, 200, headers);
      } catch (error) {
        return response({ success: false, message: error.message }, 502, headers);
      }
    }

    return response({ success: false, message: "Unknown endpoint" }, 404, headers);
  },

  async scheduled(controller, env, ctx) {
    // Do not run historical ingestion and live snapshots in the same CPU budget.
    // Snapshot ticks stay on the existing five-minute cadence; ingestion uses the
    // other four minute ticks so neither task competes with the other.
    const localMinute = Number(
      new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Kolkata",
        minute: "2-digit",
        hourCycle: "h23"
      }).formatToParts(new Date()).find(part => part.type === "minute")?.value || 0
    );
    const snapshotTick = localMinute % 5 === 0;

    ctx.waitUntil((async () => {
      const firedAt = new Date().toISOString();
      if (env.ANGEL_CACHE) {
        await safeKvPut(env.ANGEL_CACHE, "price-action-cron-last-fired", JSON.stringify({
          at: firedAt, cron: controller?.cron || null, scheduledTime: controller?.scheduledTime || null,
          paperDbBound: Boolean(env.PAPER_DB), angelCacheBound: true
        }), { expirationTtl: 604800 });
      }
      if (snapshotTick) {
        try {
          await runScheduledSnapshots(env);
        } catch (error) {
          console.log("Scheduled market snapshots failed:", error.message || error);
        }
        return;
      }

      // Run the D1-backed ingestion once per five minutes, offset from the
      // five-minute live snapshot tick. The Worker cron still wakes each minute,
      // but four out of five invocations perform no D1 reads.
      if (localMinute % 5 !== 1) return;
      const startedAt = new Date().toISOString();
      if (env.ANGEL_CACHE) {
        await safeKvPut(env.ANGEL_CACHE, "price-action-last-ingestion-run", JSON.stringify({
          startedAt, status: "running", paperDbBound: Boolean(env.PAPER_DB), angelCacheBound: true
        }), { expirationTtl: 604800 });
      }
      try {
        await runPriceActionIngestion(env);
        if (env.ANGEL_CACHE) {
          await safeKvPut(env.ANGEL_CACHE, "price-action-last-ingestion-run", JSON.stringify({
            startedAt, finishedAt: new Date().toISOString(), status: "completed",
            paperDbBound: Boolean(env.PAPER_DB), angelCacheBound: true
          }), { expirationTtl: 604800 });
        }
      } catch (error) {
        if (env.ANGEL_CACHE) {
          await safeKvPut(env.ANGEL_CACHE, "price-action-last-ingestion-run", JSON.stringify({
            startedAt, finishedAt: new Date().toISOString(), status: "failed",
            error: String(error?.message || error).slice(0, 180),
            paperDbBound: Boolean(env.PAPER_DB), angelCacheBound: true
          }), { expirationTtl: 604800 });
        }
        console.log("Price Action scheduled ingestion failed:", error.message || error);
      }
    })());
  },
};
