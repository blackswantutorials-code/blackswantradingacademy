# BLACKSWAN Angel One market-data adapter contract

## Safety boundary
This feature branch changes only the Paper Trading page and its static assets. It does not edit, redeploy, or replace the existing Cloudflare Worker. No Angel One secret, PIN, TOTP seed, JWT, refresh token, or API key is exposed to browser JavaScript. Do not call Angel One SmartAPI directly from the browser.

## Frontend request
The terminal polls this same-origin endpoint every 10 seconds:

GET /api/market/quotes?symbols=NIFTY%2050%2CBANKNIFTY%2CSENSEX%2CBANKEX%2CINDIA%20VIX%2CRELIANCE%2CHDFCBANK%2CICICIBANK%2CINFY%2CTCS

Expected response is either an array or an object containing a \`quotes\` or \`data\` array. Each quote row must include:
- \`symbol\` (or \`tradingSymbol\` / \`tsym\`)
- \`ltp\` (or \`lastTradedPrice\`)

Optional display fields: \`changePercent\`, \`bestBid\`, \`bestAsk\`, \`bidPrice\`, \`askPrice\`.

If the endpoint is absent, returns an error, or returns no quote rows, the UI shows ANGEL ONE FEED · NOT CONNECTED and blocks new Scalper virtual trades. It never substitutes demo prices in the Pro terminal P&L.

## Additional endpoints/data required for full depth
The current worker source and existing route contracts have not been verified in this task, so no existing Worker endpoint is changed or presumed. Before wiring additional fields, extend the secured server adapter to provide verified exchange instrument tokens and quote mapping from the official Angel One instrument master, plus:
- option chain: expiry, strike, CE/PE, LTP, bid/ask, volume, OI, change in OI, IV, Greeks and PCR;
- market depth: up to five bid/ask levels and quantities;
- market overview/scanners: indices, breadth, gainers/losers, active-by-volume/value and sector data;
- streaming updates: documented SmartAPI WebSocket authentication/subscription with reconnect and rate-limit handling.

All SmartAPI credentials and authenticated calls must remain server-side. Never invent instrument tokens or present absent fields as live data.

## Virtual execution
All BUY/SELL actions update only the existing browser-local virtual account key \`blackswanPaperTradingV1\`. No broker order-placement endpoint is called. Scalper stop/target fields are reference levels only; no unattended auto-exit is claimed.
