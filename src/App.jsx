import React, { useState, useMemo, useEffect, useRef } from "react";
import {
  LayoutDashboard, Search, Star, TrendingUp, TrendingDown, Settings, Bell, ShieldCheck, ShieldAlert,
  X, Menu, Activity, Wallet, Sparkles, Clock, ArrowUpRight, ArrowDownRight, Check, ChevronRight,
  ChevronLeft, Info, Calendar, Zap, RefreshCw, Pencil, Target, Bitcoin, Filter, Trash2, Send,
  MessageCircle, Globe, Sun, Moon, LogOut, AlertTriangle, ExternalLink, Briefcase, Eye, Star as StarIcon,
} from "lucide-react";
import { auth, onAuthStateChanged, emailSignIn, emailSignUp, googleSignIn, logout as fbLogout, authErr } from "./firebase";
import { getState, saveProfile, apiInvest, apiSell, apiDelete, apiWatch, apiAnalyze, createCheckout, verifyCheckout, getCompliance, apiAiAnalyze, getEarnings, getAiPicks, getCatalog } from "./api";

/* ===== error boundary (prevents a blank screen on any render error) ===== */
class ErrorBoundary extends React.Component {
  constructor(p) { super(p); this.state = { err: null }; }
  static getDerivedStateFromError(err) { return { err }; }
  render() {
    if (this.state.err) return (
      <div style={{ padding: 28, fontFamily: "system-ui, sans-serif", color: "#E9EDF3", background: "#0A0E14", minHeight: "100vh" }}>
        <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 10 }}>Something went wrong while rendering.</div>
        <pre style={{ whiteSpace: "pre-wrap", color: "#F0736F", fontSize: 12.5, background: "#111823", padding: 14, borderRadius: 10 }}>{String(this.state.err && this.state.err.message || this.state.err)}</pre>
      </div>
    );
    return this.props.children;
  }
}

/* ===== module-level config (set at top of App render) ===== */
let CUR = { code: "USD", rate: 1 };
let LANG = "en";
const AED = 3.6725;
const money = (n) => {
  const raw = (n || 0) * CUR.rate;
  const a = Math.abs(raw);
  const sign = raw < 0 ? "-" : "";
  // keep real decimals for low-priced assets; round only large amounts (budgets, totals) for clean display
  const s = a === 0 ? "0"
    : a < 1 ? String(+a.toFixed(4))          // sub-$1 coins: ADA, XLM, DOGE …
    : a < 1000 ? String(+a.toFixed(2))       // $1–$999: real cents (ATOM $2.31, AAPL $316.16)
    : Math.round(a).toLocaleString();        // ≥$1000: rounded with separators ($10,000)
  return CUR.code === "AED" ? `${sign}${s} AED` : `${sign}$${s}`;
};
const TR = {
  en: { tagline: "SHARIA INVESTING", welcome: "Welcome back", createAcct: "Create your account", email: "Email", password: "Password", name: "Full name", login: "Log in", signup: "Sign up", haveAcct: "Have an account? Log in", noAcct: "New here? Create an account", cont: "Continue", back: "Back", budgetQ: "What's your total investing budget?", totalBudget: "Total budget", riskQ: "How would you describe your risk appetite?", fundHint: "Short-term is funded weekly, long-term monthly.", shortWeek: "Short-term / week", longMonth: "Long-term / month", buildPlan: "Build my plan", conservative: "Conservative", moderate: "Moderate", aggressive: "Aggressive", dashboard: "Dashboard", shortTerm: "Short term", longTerm: "Long term", watchlist: "Watchlist", myInv: "My investments", settings: "Settings", analyze: "Analyze 50 stocks", filters: "Filters", all: "All", stocks: "Stocks", crypto: "Crypto", compliant: "Compliant", doubtful: "Doubtful", funds: "Funds", freeFunds: "Free funds", profit: "Profit", invest: "Invest", amountInv: "Amount invested", stopLoss: "Stop loss", target: "Target", entry: "Entry", targets: "Targets", risk: "Risk", addOther: "Other stocks", del: "Delete", search: "Search", revealRisky: "Show high-risk (hours)", riskyWarn: "Very high risk — may move within hours", news: "Market news", earnings: "Earnings soon", weekLeft: "Short-term budget left", monthLeft: "Long-term budget left", language: "Language", currency: "Currency", theme: "Theme", dark: "Dark", light: "Light", restart: "Restart onboarding", logout: "Log out", help: "Ask HalalTradingPulse AI", askAny: "Ask anything about the platform or any stock…", weeklyReview: "Weekly review", howProfit: "How much profit or loss this week?", submit: "Submit", live: "Live", bestPicks: "Best picks", showAll: "Show all", analysisType: "Analysis", priceOk: "Prices live", marketsOpen: "Markets open", noNews: "No new headlines — showing latest", investIn: "Invest in this", howMuch: "How much are you investing?", addExternal: "Add an outside holding", symbol: "Symbol", save: "Save", risky: "High risk", account: "Account", history: "History", sell: "Sell", sold: "Sold", result: "Result", shortBudget: "Short-term budget", longBudget: "Long-term budget", planStocks: "Stocks to invest in", planShort: "short-term", planLong: "long-term", searchStock: "Search a real stock by name or symbol…", dailyPrices: "Daily prices", noResults: "No matches", perStock: "per stock", updated: "Updated", disclaimer: "These are not recommendations, but rather analyses and forecasts. Do not treat them as recommendations; instead, verify the information yourself and ensure it is Sharia-compliant, as the status of stocks can change over time." },
  ar: { tagline: "الاستثمار الحلال", welcome: "مرحبًا بعودتك", createAcct: "أنشئ حسابك", email: "البريد الإلكتروني", password: "كلمة المرور", name: "الاسم الكامل", login: "تسجيل الدخول", signup: "إنشاء حساب", haveAcct: "لديك حساب؟ سجّل الدخول", noAcct: "جديد هنا؟ أنشئ حسابًا", cont: "متابعة", back: "رجوع", budgetQ: "ما هي ميزانيتك الاستثمارية الإجمالية؟", totalBudget: "الميزانية الإجمالية", riskQ: "كيف تصف قابليتك للمخاطرة؟", fundHint: "المدى القصير يُموّل أسبوعيًا، والطويل شهريًا.", shortWeek: "قصير المدى / أسبوعيًا", longMonth: "طويل المدى / شهريًا", buildPlan: "أنشئ خطتي", conservative: "متحفّظ", moderate: "متوازن", aggressive: "جريء", dashboard: "الرئيسية", shortTerm: "قصير المدى", longTerm: "طويل المدى", watchlist: "المتابعة", myInv: "استثماراتي", settings: "الإعدادات", analyze: "تحليل 50 سهمًا", filters: "تصفية", all: "الكل", stocks: "أسهم", crypto: "عملات", compliant: "متوافق", doubtful: "مشبوه", funds: "الأموال", freeFunds: "أموال متاحة", profit: "الربح", invest: "استثمر", amountInv: "المبلغ المستثمر", stopLoss: "وقف الخسارة", target: "الهدف", entry: "الدخول", targets: "الأهداف", risk: "المخاطرة", addOther: "أسهم أخرى", del: "حذف", search: "بحث", revealRisky: "إظهار عالية الخطورة (ساعات)", riskyWarn: "مخاطرة عالية جدًا — قد تتحرك خلال ساعات", news: "أخبار السوق", earnings: "أرباح قريبًا", weekLeft: "المتبقي قصير المدى", monthLeft: "المتبقي طويل المدى", language: "اللغة", currency: "العملة", theme: "المظهر", dark: "داكن", light: "فاتح", restart: "إعادة الإعداد", logout: "تسجيل الخروج", help: "اسأل HalalTradingPulse AI", askAny: "اسأل أي شيء عن المنصة أو أي سهم…", weeklyReview: "المراجعة الأسبوعية", howProfit: "كم الربح أو الخسارة هذا الأسبوع؟", submit: "إرسال", live: "مباشر", bestPicks: "أفضل الاختيارات", showAll: "عرض الكل", analysisType: "التحليل", priceOk: "أسعار مباشرة", marketsOpen: "السوق مفتوح", noNews: "لا أخبار جديدة — عرض الأحدث", investIn: "استثمر في هذا", howMuch: "كم ستستثمر؟", addExternal: "أضف استثمارًا خارجيًا", symbol: "الرمز", save: "حفظ", risky: "خطورة عالية", account: "الحساب", history: "السجل", sell: "بيع", sold: "تم البيع", result: "النتيجة", shortBudget: "ميزانية قصيرة المدى", longBudget: "ميزانية طويلة المدى", planStocks: "أسهم للاستثمار", planShort: "قصيرة المدى", planLong: "طويلة المدى", searchStock: "ابحث عن سهم حقيقي بالاسم أو الرمز…", dailyPrices: "أسعار يومية", noResults: "لا نتائج", perStock: "لكل سهم", updated: "آخر تحديث", disclaimer: "هذي ليست توصيات بل تحاليل و توقعات. لا تاخذها كتوصيات بل تأكد منها و تأكد من انها حلال لان الاسهم تتغير مع الوقت." },
};
const t = (k) => (TR[LANG] && TR[LANG][k]) || TR.en[k] || k;

const C = {
  bg: "var(--bg)", bg2: "var(--bg2)", surface: "var(--surface)", surfaceHi: "var(--surfaceHi)",
  border: "var(--border)", borderHi: "var(--borderHi)", text: "var(--text)", mut: "var(--mut)", dim: "var(--dim)",
  emerald: "#2DD4A7", emeraldDim: "#18936F", amber: "#F5B84D", rose: "#F0736F", gold: "#CBAA63", blue: "#5B8DEF",
};

/* ===== risk / plan — splits the WHOLE budget by risk =====
   higher risk -> bigger short pool + more short trades
   lower risk  -> bigger long pool + fewer short trades */
const RISK = {
  conservative: { label: "conservative", shortShare: 0.25, maxPct: 0.10, picks: { short: 3, long: 5 } },
  moderate: { label: "moderate", shortShare: 0.45, maxPct: 0.15, picks: { short: 6, long: 3 } },
  aggressive: { label: "aggressive", shortShare: 0.70, maxPct: 0.25, picks: { short: 10, long: 1 } },
};
const r10 = (n) => Math.round(n / 10) * 10;
function computePlan(funds, p) {
  if (!p) return null;
  const r = RISK[p.risk];
  const shortPool = r10(funds * r.shortShare);
  const longPool = r10(funds * (1 - r.shortShare));
  return {
    shortShare: r.shortShare, shortPool, longPool, picks: r.picks,
    shortPer: Math.max(10, r10(shortPool / r.picks.short)),
    longPer: Math.max(10, r10(longPool / r.picks.long)),
    maxPos: r10(funds * r.maxPct),
  };
}
const suggestFor = (a, plan, free) => {
  let base = a.term === "short" ? plan.shortPer : plan.longPer;
  if (a.status === "doubtful") base *= 0.6;
  return Math.max(10, Math.min(r10(base), Math.max(10, free)));
};

/* ===== universe: stocks + crypto (fixed screening sources per asset) ===== */
const SRC = { stock: ["Yaqeen", "Musaffa", "Zoya"], crypto: ["Sharlife", "PIF", "Musaffa"] };
const mkSources = (cls, flag) => SRC[cls].map((n, i) => ({ name: n, ruling: flag === "haram" && i === 0 ? "haram" : flag === n ? "doubtful" : "halal" }));

/* ===== real Sharia rulings (Musaffa / Zoya / Yaqeen), loaded from the API =====
   each source ruling ∈ halal | doubtful | haram | unknown(not rated). Optional `overall`
   forces the status for consensus cases (e.g. crypto the screeners don't cover). */
let COMPLIANCE = {};
let AI_PICKS = {};                                     // { TICKER: {verdict,score,slPct,t1Pct,term,horizonDays,summary,news,...} } from the shared AI cache
const complianceSources = (ticker) => {
  const r = COMPLIANCE[ticker] || {};
  return [
    { name: "Musaffa", ruling: r.musaffa || "unknown" },
    { name: "Zoya", ruling: r.zoya || "unknown" },
    { name: "Yaqeen", ruling: r.yaqeen || "unknown" },
  ];
};
const assetStatus = (ticker) => {
  const r = COMPLIANCE[ticker];
  if (r && r.overall) return r.overall;                          // consensus override
  const s = complianceSources(ticker);
  if (s.some((x) => x.ruling === "haram")) return "haram";       // any source haram -> hidden
  const known = s.filter((x) => x.ruling !== "unknown");
  if (known.length && known.every((x) => x.ruling === "halal")) return "compliant";
  return "doubtful";                                             // mixed, or nothing rated it
};
const isHaramTicker = (ticker) => assetStatus(ticker) === "haram";
const complianceNote = (ticker) => (COMPLIANCE[ticker] && COMPLIANCE[ticker].note) || "";
// The asset catalog is loaded dynamically from the backend (catalog.php) — no longer hardcoded.
// Each entry: { t, name, sector, cls, flag }. Prices come only from the live market feed.
let BASE = [];

/* real-stock directory for the "Other stocks" search (name/symbol lookup) */
const TICKERS = [
  ["AAPL", "Apple Inc.", 229], ["MSFT", "Microsoft Corp.", 462], ["NVDA", "NVIDIA Corp.", 141], ["GOOGL", "Alphabet Inc.", 178], ["AMZN", "Amazon.com", 205], ["META", "Meta Platforms", 585], ["TSLA", "Tesla Inc.", 342], ["AMD", "Advanced Micro Devices", 122], ["NFLX", "Netflix Inc.", 910], ["INTC", "Intel Corp.", 24], ["ADBE", "Adobe Inc.", 555], ["CRM", "Salesforce Inc.", 330], ["ORCL", "Oracle Corp.", 175], ["QCOM", "Qualcomm Inc.", 168], ["AVGO", "Broadcom Inc.", 175], ["TXN", "Texas Instruments", 205], ["MU", "Micron Technology", 105], ["AMAT", "Applied Materials", 205], ["ASML", "ASML Holding", 720], ["CSCO", "Cisco Systems", 58], ["NOW", "ServiceNow", 1010], ["SNOW", "Snowflake", 165], ["PLTR", "Palantir", 68], ["SHOP", "Shopify", 108], ["UBER", "Uber Technologies", 72], ["ABNB", "Airbnb", 135], ["COIN", "Coinbase", 245], ["PYPL", "PayPal", 78], ["SQ", "Block Inc.", 78], ["JNJ", "Johnson & Johnson", 152], ["PFE", "Pfizer", 26], ["MRK", "Merck & Co.", 100], ["ABBV", "AbbVie", 178], ["LLY", "Eli Lilly", 780], ["TMO", "Thermo Fisher", 520], ["DHR", "Danaher", 240], ["ISRG", "Intuitive Surgical", 500], ["MDT", "Medtronic", 88], ["AMGN", "Amgen", 300], ["UNH", "UnitedHealth", 560], ["PG", "Procter & Gamble", 168], ["KO", "Coca-Cola", 62], ["PEP", "PepsiCo", 155], ["COST", "Costco", 920], ["WMT", "Walmart", 88], ["NKE", "Nike", 76], ["MCD", "McDonald's", 300], ["SBUX", "Starbucks", 96], ["HD", "Home Depot", 410], ["LOW", "Lowe's", 250], ["TGT", "Target", 150], ["DIS", "Walt Disney", 112], ["CAT", "Caterpillar", 385], ["DE", "Deere & Co.", 460], ["HON", "Honeywell", 220], ["GE", "GE Aerospace", 190], ["BA", "Boeing", 180], ["UPS", "United Parcel", 130], ["UNP", "Union Pacific", 240], ["XOM", "Exxon Mobil", 119], ["CVX", "Chevron", 155], ["LMT", "Lockheed Martin", 470], ["V", "Visa Inc.", 305], ["MA", "Mastercard", 520], ["JPM", "JPMorgan Chase", 268], ["BAC", "Bank of America", 45], ["WFC", "Wells Fargo", 72], ["T", "AT&T", 22], ["VZ", "Verizon", 44], ["F", "Ford Motor", 11],
  ["BTC", "Bitcoin", 68000], ["ETH", "Ethereum", 3400], ["SOL", "Solana", 172], ["BNB", "BNB", 605], ["XRP", "XRP", 0.62], ["ADA", "Cardano", 0.62], ["DOGE", "Dogecoin", 0.16], ["DOT", "Polkadot", 7.1], ["LINK", "Chainlink", 18.4], ["MATIC", "Polygon", 0.72], ["LTC", "Litecoin", 92], ["AVAX", "Avalanche", 38],
].map(([t, name, price]) => ({ t, name, price, cls: t.length <= 5 && price < 3000 && ["BTC", "ETH", "SOL", "BNB", "XRP", "ADA", "DOGE", "DOT", "LINK", "MATIC", "LTC", "AVAX"].includes(t) ? "crypto" : "stock" }));

const ANALYSES = ["Swing + structure", "Pullback continuation", "Breakout momentum", "Trend-following", "Mean-reversion", "News-driven catalyst"];
const NEWS_T = ["upgraded by two analysts this week", "beat on the latest earnings print", "unusual call-option volume detected", "broke out of a multi-month base", "sector rotation is driving inflows", "management guided higher for next quarter", "insider buying reported in filings", "quiet news flow — technical setup only"];
const hash = (s) => s.split("").reduce((a, c) => a + c.charCodeAt(0) * 31, 7);
const rng = (n) => { const x = Math.sin(n) * 10000; return x - Math.floor(x); };
const pick = (a, s) => a[Math.floor(rng(s) * a.length)];
const DAY = () => Math.floor(Date.now() / 86400000);          // integer day index (changes at UTC midnight)
const df = (t, day) => 0.99 + rng(hash(t) * 1.7 + day * 13.1) * 0.02; // stable per ticker per day, ±1%
const priceOn = (base, t, day) => +(base * df(t, day)).toFixed(base < 5 ? 4 : 2);
const fmtDate = (d) => d.toLocaleDateString(LANG === "ar" ? "ar" : undefined, { month: "short", day: "numeric" });
const addDays = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d; };

// Build a pick from a catalog entry. Prices come only from the live feed (added later by withLive);
// AI verdict/score/levels come only from a REAL analysis (AI_PICKS). Nothing is fabricated.
function genAsset(b) {
  const ai = AI_PICKS[b.t];                              // real AI analysis (verdict/score/levels) or undefined
  const aiReal = !!ai;
  const sources = complianceSources(b.t);
  const known = sources.filter((s) => s.ruling !== "unknown");
  const passed = known.filter((s) => s.ruling === "halal").length;
  const total = known.length || sources.length;      // ring denominator = sources that actually rated it
  const status = assetStatus(b.t);
  const horizonDays = aiReal && ai.horizonDays != null ? ai.horizonDays : null;
  const term = aiReal && ai.term ? ai.term : "long";  // un-analyzed assets default to the long-term bucket so they stay visible
  const intraday = aiReal && horizonDays === 0;
  const slPct = aiReal && ai.slPct != null ? +(+ai.slPct).toFixed(1) : null;   // percent, e.g. 6
  const t1Pct = aiReal && ai.t1Pct != null ? +(+ai.t1Pct).toFixed(1) : null;
  return {
    t: b.t, name: b.name, sector: b.sector, cls: b.cls, flag: b.flag,
    sources, passed, total, status,
    aiReal, verdict: aiReal ? ai.verdict : null, aiScore: aiReal ? ai.score : null, aiSummary: aiReal ? ai.summary : null,
    news: aiReal ? (ai.news || null) : null,
    term, horizonDays, intraday, confidence: aiReal && ai.score != null ? ai.score : 0,
    slPct, t1Pct,
    // filled in by withLive() once a real live price arrives:
    price: null, base: null, chg: null, entry: null, sl: null, targets: null, rr: null, liveReal: false,
  };
}
// crypto -> TradingView's aggregated CRYPTO feed (not a single exchange); stocks -> bare ticker (TV resolves the listing)
const tvSymbol = (a) => (a.cls === "crypto" ? `CRYPTO:${a.t}USD` : a.t);

/* ===== live prices: real quotes from free market APIs =====
   crypto -> CoinGecko (no key, one request for all coins)
   stocks -> Finnhub  (free key, real-time US quotes, ~60 req/min) */
const FINNHUB_KEY = "d97vqp1r01qng2npsrqgd97vqp1r01qng2npsrr0";

/* map our tickers to CoinGecko coin ids; anything here is treated as crypto */
const CG_IDS = {
  BTC: "bitcoin", ETH: "ethereum", ADA: "cardano", SOL: "solana", DOT: "polkadot",
  LINK: "chainlink", MATIC: "matic-network", LTC: "litecoin", AVAX: "avalanche-2",
  ALGO: "algorand", XLM: "stellar", ATOM: "cosmos", BNB: "binancecoin",
  AAVE: "aave", MKR: "maker", XRP: "ripple", DOGE: "dogecoin",
};

/* all requested coins in one CoinGecko call — real price + real 24h % change */
async function fetchCrypto(symbols) {
  const wanted = symbols.filter((s) => CG_IDS[s]);
  if (!wanted.length) return {};
  const ids = [...new Set(wanted.map((s) => CG_IDS[s]))].join(",");
  const res = await fetch(`https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd&include_24hr_change=true`);
  if (!res.ok) return {};
  const data = await res.json();
  const out = {};
  for (const s of wanted) {
    const d = data[CG_IDS[s]]; const p = d && d.usd;
    if (isFinite(p) && p > 0) out[s] = { p, chg: isFinite(d.usd_24h_change) ? +(+d.usd_24h_change).toFixed(2) : 0 };
  }
  return out;
}

/* Finnhub /quote — real price (c) + real daily % change (dp); batched for the rate limit */
async function fetchStocks(symbols) {
  const out = {}; const batch = 8;
  for (let i = 0; i < symbols.length; i += batch) {
    const slice = symbols.slice(i, i + batch);
    const rows = await Promise.all(slice.map(async (s) => {
      try {
        const res = await fetch(`https://finnhub.io/api/v1/quote?symbol=${encodeURIComponent(s)}&token=${FINNHUB_KEY}`);
        if (!res.ok) return [s, null];
        return [s, await res.json()];
      } catch { return [s, null]; }
    }));
    for (const [s, d] of rows) if (d && isFinite(d.c) && d.c > 0) out[s] = { p: d.c, chg: isFinite(d.dp) ? +(+d.dp).toFixed(2) : 0 };
    if (i + batch < symbols.length) await new Promise((r) => setTimeout(r, 300));
  }
  return out;
}

/* returns { SYM: { p: price, chg: dailyPercent } } */
async function fetchLivePrices(tickers) {
  const up = [...new Set(tickers.map((x) => x.toUpperCase()))];
  const crypto = up.filter((s) => CG_IDS[s]);
  const stocks = up.filter((s) => !CG_IDS[s]);
  const [c, s] = await Promise.all([fetchCrypto(crypto), fetchStocks(stocks)]);
  return { ...c, ...s };
}

/* real market news headlines (Finnhub general market news) */
async function fetchMarketNews() {
  try {
    const res = await fetch(`https://finnhub.io/api/v1/news?category=general&token=${FINNHUB_KEY}`);
    if (!res.ok) return [];
    const arr = await res.json();
    return (Array.isArray(arr) ? arr : []).filter((n) => n && n.headline)
      .slice(0, 10).map((n) => ({ headline: n.headline, source: n.source || "", dt: n.datetime ? n.datetime * 1000 : null, url: n.url || "" }));
  } catch { return []; }
}

/* ===== primitives ===== */
const Panel = ({ children, style, pad = 20 }) => <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 16, padding: pad, ...style }}>{children}</div>;
const Section = ({ children, right }) => <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}><span style={{ fontSize: 12, fontWeight: 600, letterSpacing: ".05em", textTransform: "uppercase", color: C.dim }}>{children}</span>{right}</div>;
function Change({ v, size = 13 }) { if (v == null || !isFinite(v)) return null; const up = v >= 0, col = up ? C.emerald : C.rose, A = up ? ArrowUpRight : ArrowDownRight; return <span style={{ display: "inline-flex", alignItems: "center", gap: 2, color: col, fontFamily: "'JetBrains Mono',monospace", fontSize: size, fontWeight: 600 }}><A size={size + 1} />{up ? "+" : ""}{v.toFixed(2)}%</span>; }
function Spark({ data, up, w = 92, h = 30 }) {
  const col = up ? C.emerald : C.rose, vals = data.map((d) => d.v), min = Math.min(...vals), max = Math.max(...vals), pad = 2;
  const pts = data.map((d, i) => `${pad + (i / (data.length - 1)) * (w - pad * 2)},${h - pad - ((d.v - min) / (max - min || 1)) * (h - pad * 2)}`).join(" ");
  const id = "s" + (up ? "u" : "d") + w + h;
  return <svg width={w} height={h} style={{ display: "block" }}><defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={col} stopOpacity=".28" /><stop offset="100%" stopColor={col} stopOpacity="0" /></linearGradient></defs><polyline points={`${pad},${h} ${pts} ${w - pad},${h}`} fill={`url(#${id})`} /><polyline points={pts} fill="none" stroke={col} strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" /></svg>;
}
function Ring({ passed, total, status, size = 46, stroke = 5 }) {
  const col = status === "compliant" ? C.emerald : C.amber, r = (size - stroke) / 2, circ = 2 * Math.PI * r, off = circ - (passed / total) * circ;
  return <div style={{ position: "relative", width: size, height: size, flexShrink: 0 }}><svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}><circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={C.border} strokeWidth={stroke} /><circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={col} strokeWidth={stroke} strokeDasharray={circ} strokeDashoffset={off} strokeLinecap="round" style={{ transition: "stroke-dashoffset .7s" }} /></svg><div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center" }}><span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: size * 0.25, fontWeight: 700, color: col }}>{passed}/{total}</span></div></div>;
}
function Badge({ status, small }) { const c = status === "compliant"; const col = c ? C.emerald : C.amber, I = c ? ShieldCheck : ShieldAlert; return <span style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: small ? "2px 8px" : "4px 10px", borderRadius: 999, fontSize: small ? 11 : 12, fontWeight: 600, color: col, background: col + "18", border: `1px solid ${col}33` }}><I size={small ? 11 : 13} /> {c ? t("compliant") : t("doubtful")}</span>; }
function TermPill({ a }) { if (!a.aiReal || a.horizonDays == null) return null; const col = a.intraday ? C.rose : a.term === "short" ? C.blue : C.gold; const lbl = a.intraday ? t("risky") : a.term === "short" ? `~${a.horizonDays}d` : `~${Math.round(a.horizonDays / 7)}w`; return <span style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "3px 9px", borderRadius: 6, fontSize: 11, fontWeight: 700, color: col, background: col + "16", border: `1px solid ${col}30` }}>{a.intraday ? <AlertTriangle size={11} /> : <Clock size={11} />} {lbl}</span>; }
function VerdictPill({ v, score }) { const col = v === "buy" ? C.emerald : v === "avoid" ? C.rose : C.amber; return <span title="AI verdict" style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "3px 9px", borderRadius: 6, fontSize: 11, fontWeight: 800, textTransform: "uppercase", letterSpacing: ".03em", color: col, background: col + "16", border: `1px solid ${col}30` }}><Sparkles size={10} /> {v}{score != null ? ` ${score}` : ""}</span>; }
const btnP = { display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8, border: "none", cursor: "pointer", fontWeight: 700, color: "#052018", background: `linear-gradient(120deg, ${C.emerald}, ${C.emeraldDim})` };
const inputS = { width: "100%", padding: "12px 14px", borderRadius: 12, border: `1px solid ${C.borderHi}`, background: C.bg, color: C.text, fontSize: 15, fontFamily: "'JetBrains Mono',monospace", outline: "none" };
const lbl = { fontSize: 12, color: C.mut, display: "block", marginBottom: 7 };

/* ===== landing page ===== */
function Landing({ onGetStarted, onLogin }) {
  const wrap = { position: "relative" };
  const Logo = ({ size = 34 }) => (
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <span style={{ width: size, height: size, borderRadius: size * 0.3, display: "grid", placeItems: "center", background: `linear-gradient(135deg, ${C.emerald}, ${C.emeraldDim})` }}><ShieldCheck size={size * 0.56} color="#04140f" /></span>
      <span style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, fontSize: size * 0.5, color: C.text }}>HalalTradingPulse</span>
    </div>
  );
  const primaryBtn = { ...btnP, padding: "13px 22px", borderRadius: 12, fontSize: 15 };
  const ghostBtn = { display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8, padding: "12px 20px", borderRadius: 12, border: `1px solid ${C.borderHi}`, background: "transparent", color: C.text, fontWeight: 600, fontSize: 14.5, cursor: "pointer" };

  const FEATURES = [
    [ShieldCheck, "Triple-source halal screening", "Every asset is checked against Musaffa, Zoya & Yaqeen. Anything haram is hidden; doubtful is flagged so you decide."],
    [Sparkles, "AI-analyzed picks", "An AI analyst reviews fundamentals, forecasts and news for each candidate — so you see the reasoning, not just a ticker."],
    [Activity, "Real-time prices", "Live streaming quotes for stocks and crypto — the same numbers the market sees, not delayed estimates."],
    [TrendingUp, "Pro TradingView charts", "Full candlestick + line charts, every timeframe and indicator, built right into each asset."],
    [Target, "Risk-based plans", "Tell us your budget and risk appetite; we split it into short- and long-term picks with entries, stop-loss and targets."],
    [Briefcase, "Track your portfolio", "Invest, watch, and review your positions and history — saved to your account, on every device."],
  ];
  const STEPS = [
    ["1", "Set budget & risk", "Pick your total budget and how much risk you're comfortable with. We build your plan instantly."],
    ["2", "Get halal picks", "Run an analysis to get screened, AI-reviewed stocks and crypto — each with entry, stop-loss and targets."],
    ["3", "Invest & track", "Add positions, follow them live, and review your wins and losses over time."],
  ];
  const TIERS = [
    { name: "Starter", price: "49.99", per: "1 analysis / day", feats: ["Full halal-screened universe", "Real-time prices & charts", "Portfolio & watchlist"] },
    { name: "Pro", price: "69.99", per: "3 analyses / day", featured: true, feats: ["Everything in Starter", "3× daily deep analyses", "Priority AI research"] },
    { name: "Elite", price: "99.99", per: "5 analyses / day", feats: ["Everything in Pro", "5× daily deep analyses", "Maximum coverage"] },
  ];
  const FAQ = [
    ["Is it really halal?", "Every asset is screened against three independent Sharia sources — Musaffa, Zoya and Yaqeen. If any flags it as non-compliant, it's hidden. This is analysis to help you, not a religious ruling — always verify for yourself."],
    ["Do you invest my money?", "No. HalalTradingPulse is an analysis and tracking tool. You see picks, prices and levels; you place any real trades yourself with your own broker."],
    ["Where do the prices come from?", "Live market feeds — real-time streaming for stocks and crypto, plus professional TradingView charts."],
    ["Can I cancel anytime?", "Yes. Subscriptions are monthly and you can cancel whenever you like."],
  ];

  const Section = ({ children, style }) => <section style={{ padding: "72px 0", ...style }}><div className="lp-wrap">{children}</div></section>;
  const eyebrow = (txt) => <div style={{ display: "inline-flex", alignItems: "center", gap: 7, padding: "6px 13px", borderRadius: 999, background: C.emerald + "16", border: `1px solid ${C.emerald}33`, color: C.emerald, fontSize: 12, fontWeight: 700, letterSpacing: ".03em" }}><ShieldCheck size={13} /> {txt}</div>;
  const h2 = { fontFamily: "'Space Grotesk',sans-serif", fontSize: "clamp(26px,4vw,38px)", fontWeight: 700, color: C.text, margin: 0, lineHeight: 1.15 };

  return (
    <div style={{ ...wrap, background: C.bg, minHeight: "100vh", fontFamily: "'Inter',sans-serif", overflowX: "hidden" }}>
      {/* ambient glow */}
      <div style={{ position: "absolute", top: -180, insetInlineEnd: -120, width: 520, height: 520, borderRadius: "50%", background: `radial-gradient(circle, ${C.emerald}22, transparent 65%)`, pointerEvents: "none" }} />

      {/* nav */}
      <nav style={{ position: "sticky", top: 0, zIndex: 40, background: "var(--headerBg)", backdropFilter: "blur(10px)", borderBottom: `1px solid ${C.border}` }}>
        <div className="lp-wrap" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 22px" }}>
          <Logo />
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <button onClick={onLogin} style={{ background: "none", border: "none", color: C.mut, fontWeight: 600, fontSize: 14, cursor: "pointer", padding: "8px 12px" }}>Log in</button>
            <button onClick={onGetStarted} style={{ ...btnP, padding: "9px 16px", borderRadius: 10, fontSize: 13.5 }}>Get started</button>
          </div>
        </div>
      </nav>

      {/* hero */}
      <Section style={{ paddingTop: 64 }}>
        <div className="lp-hero">
          <div className="lp-fade">
            {eyebrow("Sharia-compliant investing")}
            <h1 style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: "clamp(34px,6vw,58px)", fontWeight: 700, color: C.text, lineHeight: 1.08, margin: "18px 0 0" }}>
              Invest with confidence.<br /><span style={{ background: `linear-gradient(120deg, ${C.emerald}, ${C.gold})`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Every pick, screened halal.</span>
            </h1>
            <p style={{ fontSize: "clamp(15px,2.2vw,18px)", color: C.mut, lineHeight: 1.6, margin: "20px 0 0", maxWidth: 520 }}>
              Real-time, AI-analyzed stock and crypto picks — screened against Musaffa, Zoya and Yaqeen, with live charts, entry, stop-loss and targets. All in one place.
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 30 }}>
              <button onClick={onGetStarted} style={primaryBtn}><Sparkles size={17} /> Start free</button>
              <button onClick={() => document.getElementById("lp-pricing").scrollIntoView({ behavior: "smooth" })} style={ghostBtn}>See plans</button>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 26, flexWrap: "wrap", color: C.dim, fontSize: 12.5 }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><Check size={14} color={C.emerald} /> Free trial</span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><Check size={14} color={C.emerald} /> No trade placed for you</span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><Check size={14} color={C.emerald} /> Cancel anytime</span>
            </div>
          </div>

          {/* hero visual: mock pick card */}
          <div className="lp-herovis lp-float" style={{ justifySelf: "center" }}>
            <div style={{ width: "min(340px,86vw)", background: C.surface, border: `1px solid ${C.borderHi}`, borderRadius: 20, padding: 20, boxShadow: "0 30px 80px rgba(0,0,0,.45)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
                  <div style={{ position: "relative", width: 44, height: 44 }}>
                    <svg width="44" height="44" style={{ transform: "rotate(-90deg)" }}><circle cx="22" cy="22" r="19" fill="none" stroke={C.border} strokeWidth="5" /><circle cx="22" cy="22" r="19" fill="none" stroke={C.emerald} strokeWidth="5" strokeDasharray={2 * Math.PI * 19} strokeDashoffset={0} strokeLinecap="round" /></svg>
                    <span style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", fontFamily: "'JetBrains Mono',monospace", fontSize: 11, fontWeight: 700, color: C.emerald }}>3/3</span>
                  </div>
                  <div><div style={{ fontFamily: "'JetBrains Mono',monospace", fontWeight: 700, color: C.text, fontSize: 14 }}>AAPL</div><div style={{ fontSize: 11, color: C.mut }}>Apple Inc.</div></div>
                </div>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "3px 9px", borderRadius: 999, fontSize: 11, fontWeight: 700, color: C.emerald, background: C.emerald + "18", border: `1px solid ${C.emerald}33` }}><ShieldCheck size={12} /> Halal</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 14 }}>
                <div>
                  <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: 24, fontWeight: 700, color: C.text }}>$316.16</div>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 3, color: C.emerald, fontFamily: "'JetBrains Mono',monospace", fontSize: 13, fontWeight: 600 }}><ArrowUpRight size={14} /> +1.08%</span>
                </div>
                <svg width="120" height="44" viewBox="0 0 120 44"><defs><linearGradient id="lpg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={C.emerald} stopOpacity=".3" /><stop offset="100%" stopColor={C.emerald} stopOpacity="0" /></linearGradient></defs><polyline points="2,42 2,32 18,30 34,34 50,22 66,26 82,14 98,18 116,6 116,42" fill="url(#lpg)" /><polyline points="2,32 18,30 34,34 50,22 66,26 82,14 98,18 116,6" fill="none" stroke={C.emerald} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" /></svg>
              </div>
              <div style={{ display: "flex", gap: 8, fontSize: 11, fontFamily: "'JetBrains Mono',monospace", marginBottom: 14 }}>
                <span style={{ color: C.mut }}>Entry <b style={{ color: C.text }}>$316</b></span>
                <span style={{ color: C.rose }}>SL $299</span>
                <span style={{ color: C.emerald }}>T1 +5.3%</span>
              </div>
              <button style={{ ...btnP, width: "100%", padding: 10, borderRadius: 11, fontSize: 13 }}><Wallet size={14} /> Invest · $750</button>
            </div>
          </div>
        </div>

        {/* trust bar */}
        <div style={{ marginTop: 56, padding: "20px 24px", borderRadius: 16, background: C.surface, border: `1px solid ${C.border}`, display: "flex", alignItems: "center", justifyContent: "center", gap: "10px 28px", flexWrap: "wrap" }}>
          <span style={{ fontSize: 12.5, color: C.dim, fontWeight: 600 }}>Screened against</span>
          {["Musaffa", "Zoya", "Yaqeen"].map((n) => <span key={n} style={{ display: "inline-flex", alignItems: "center", gap: 7, fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, fontSize: 16, color: C.text }}><ShieldCheck size={15} color={C.emerald} /> {n}</span>)}
        </div>
      </Section>

      {/* features */}
      <Section style={{ paddingTop: 20 }}>
        <div style={{ textAlign: "center", marginBottom: 44 }}>
          {eyebrow("Why HalalTradingPulse")}
          <h2 style={{ ...h2, marginTop: 16 }}>Everything you need to invest the halal way</h2>
        </div>
        <div className="lp-features">
          {FEATURES.map(([Ic, title, desc]) => (
            <div key={title} style={{ padding: 22, borderRadius: 16, background: C.surface, border: `1px solid ${C.border}` }}>
              <span style={{ width: 42, height: 42, borderRadius: 12, display: "grid", placeItems: "center", background: C.emerald + "16", color: C.emerald, marginBottom: 14 }}><Ic size={21} /></span>
              <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 600, fontSize: 16.5, color: C.text, marginBottom: 7 }}>{title}</div>
              <div style={{ fontSize: 13.5, color: C.mut, lineHeight: 1.55 }}>{desc}</div>
            </div>
          ))}
        </div>
      </Section>

      {/* how it works */}
      <Section style={{ background: C.bg2, borderBlock: `1px solid ${C.border}` }}>
        <div style={{ textAlign: "center", marginBottom: 44 }}><h2 style={h2}>How it works</h2></div>
        <div className="lp-steps">
          {STEPS.map(([n, title, desc]) => (
            <div key={n} style={{ padding: 24, borderRadius: 16, background: C.surface, border: `1px solid ${C.border}`, position: "relative" }}>
              <span style={{ width: 40, height: 40, borderRadius: 999, display: "grid", placeItems: "center", background: `linear-gradient(135deg, ${C.emerald}, ${C.emeraldDim})`, color: "#04140f", fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, fontSize: 18, marginBottom: 14 }}>{n}</span>
              <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 600, fontSize: 17, color: C.text, marginBottom: 7 }}>{title}</div>
              <div style={{ fontSize: 13.5, color: C.mut, lineHeight: 1.55 }}>{desc}</div>
            </div>
          ))}
        </div>
      </Section>

      {/* pricing */}
      <Section>
        <div id="lp-pricing" style={{ textAlign: "center", marginBottom: 44, scrollMarginTop: 80 }}>
          {eyebrow("Simple pricing")}
          <h2 style={{ ...h2, marginTop: 16 }}>Choose your plan</h2>
          <p style={{ fontSize: 15, color: C.mut, marginTop: 12 }}>Start with a free trial — upgrade for more daily analyses.</p>
        </div>
        <div className="lp-pricing">
          {TIERS.map((tr) => (
            <div key={tr.name} style={{ padding: 26, borderRadius: 18, background: tr.featured ? `linear-gradient(180deg, ${C.emerald}12, ${C.surface})` : C.surface, border: `1px solid ${tr.featured ? C.emerald : C.border}`, position: "relative", display: "flex", flexDirection: "column" }}>
              {tr.featured && <span style={{ position: "absolute", top: -12, insetInlineStart: "50%", transform: "translateX(-50%)", padding: "4px 12px", borderRadius: 999, background: C.emerald, color: "#04140f", fontSize: 11, fontWeight: 800, letterSpacing: ".04em" }}>MOST POPULAR</span>}
              <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, fontSize: 18, color: C.text }}>{tr.name}</div>
              <div style={{ display: "flex", alignItems: "baseline", gap: 4, margin: "12px 0 4px" }}>
                <span style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, fontSize: 36, color: C.text }}>${tr.price}</span>
                <span style={{ fontSize: 13, color: C.dim }}>/mo</span>
              </div>
              <div style={{ fontSize: 13, color: C.emerald, fontWeight: 600, marginBottom: 18 }}>{tr.per}</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 22 }}>
                {tr.feats.map((f) => <div key={f} style={{ display: "flex", gap: 9, fontSize: 13.5, color: C.text }}><Check size={16} color={C.emerald} style={{ flexShrink: 0, marginTop: 1 }} /> {f}</div>)}
              </div>
              <button onClick={onGetStarted} style={{ ...(tr.featured ? btnP : ghostBtn), width: "100%", padding: 12, borderRadius: 11, fontSize: 14, marginTop: "auto" }}>Get started</button>
            </div>
          ))}
        </div>
      </Section>

      {/* faq */}
      <Section style={{ background: C.bg2, borderBlock: `1px solid ${C.border}` }}>
        <div style={{ maxWidth: 720, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 40 }}><h2 style={h2}>Frequently asked</h2></div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {FAQ.map(([q, a]) => (
              <div key={q} style={{ padding: 20, borderRadius: 14, background: C.surface, border: `1px solid ${C.border}` }}>
                <div style={{ fontWeight: 700, color: C.text, fontSize: 15, marginBottom: 8 }}>{q}</div>
                <div style={{ fontSize: 13.5, color: C.mut, lineHeight: 1.6 }}>{a}</div>
              </div>
            ))}
          </div>
        </div>
      </Section>

      {/* final CTA */}
      <Section>
        <div style={{ textAlign: "center", padding: "48px 24px", borderRadius: 22, background: `linear-gradient(135deg, ${C.emerald}18, ${C.gold}10)`, border: `1px solid ${C.emerald}33` }}>
          <h2 style={{ ...h2, fontSize: "clamp(24px,3.5vw,34px)" }}>Start investing the halal way</h2>
          <p style={{ fontSize: 15, color: C.mut, margin: "14px 0 26px" }}>Create your free account in seconds.</p>
          <button onClick={onGetStarted} style={{ ...primaryBtn, padding: "15px 30px", fontSize: 16 }}><Sparkles size={18} /> Get started free</button>
        </div>
      </Section>

      {/* footer */}
      <footer style={{ borderTop: `1px solid ${C.border}`, padding: "34px 0" }}>
        <div className="lp-wrap" style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 14 }}>
            <Logo size={30} />
            <div style={{ display: "flex", gap: 18, fontSize: 13, color: C.mut }}>
              <button onClick={onLogin} style={{ background: "none", border: "none", color: C.mut, cursor: "pointer", fontSize: 13 }}>Log in</button>
              <button onClick={onGetStarted} style={{ background: "none", border: "none", color: C.emerald, cursor: "pointer", fontSize: 13, fontWeight: 600 }}>Get started</button>
            </div>
          </div>
          <div style={{ fontSize: 11.5, color: C.dim, lineHeight: 1.6, borderTop: `1px solid ${C.border}`, paddingTop: 16 }}>
            {t("disclaimer")}
          </div>
          <div style={{ fontSize: 12, color: C.dim }}>© {new Date().getFullYear()} HalalTradingPulse. Not financial advice.</div>
        </div>
      </footer>
    </div>
  );
}

/* ===== auth (Firebase: email/password + Google) ===== */
function Auth({ initialMode = "signup", onBackHome }) {
  const [mode, setMode] = useState(initialMode);
  const [f, setF] = useState({ name: "", email: "", password: "" });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const ok = f.email.includes("@") && f.password.length >= 6 && (mode === "login" || f.name);
  // on success, App's onAuthStateChanged listener takes over and hydrates from the DB
  const doEmail = async () => {
    if (!ok || busy) return; setBusy(true); setErr("");
    try { mode === "login" ? await emailSignIn(f.email, f.password) : await emailSignUp(f.name, f.email, f.password); }
    catch (e) { setErr(authErr(e)); setBusy(false); }
  };
  const doGoogle = async () => {
    if (busy) return; setBusy(true); setErr("");
    try { await googleSignIn(); } catch (e) { setErr(authErr(e)); setBusy(false); }
  };
  return (
    <div style={{ minHeight: "100vh", background: C.bg, display: "grid", placeItems: "center", padding: 20, fontFamily: "'Inter',sans-serif" }}>
      <div style={{ width: "100%", maxWidth: 400 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, justifyContent: "center", marginBottom: 26 }}>
          <span style={{ width: 38, height: 38, borderRadius: 11, display: "grid", placeItems: "center", background: `linear-gradient(135deg, ${C.emerald}, ${C.emeraldDim})` }}><ShieldCheck size={21} color="#04140f" /></span>
          <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, fontSize: 20, color: C.text }}>HalalTradingPulse</div>
        </div>
        <Panel>
          <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 600, fontSize: 18, color: C.text, marginBottom: 16 }}>{mode === "login" ? t("welcome") : t("createAcct")}</div>
          <button onClick={doGoogle} disabled={busy} style={{ width: "100%", padding: 12, borderRadius: 12, border: `1px solid ${C.borderHi}`, background: C.bg, color: C.text, fontWeight: 600, fontSize: 14, cursor: busy ? "not-allowed" : "pointer", opacity: busy ? 0.6 : 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 10, marginBottom: 16 }}>
            <svg width="18" height="18" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3c-1.6 4.7-6.1 8-11.3 8-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.5 4.6 29.5 2.5 24 2.5 12.1 2.5 2.5 12.1 2.5 24S12.1 45.5 24 45.5 45.5 35.9 45.5 24c0-1.2-.1-2.4-.4-3.5z" /><path fill="#FF3D00" d="M5 14.7l6.6 4.8C13.4 15.1 18.3 12 24 12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.5 6.1 29.5 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" transform="translate(-1.5 -1.5)" /><path fill="#4CAF50" d="M24 45.5c5.4 0 10.3-2.1 14-5.4l-6.5-5.5c-2 1.5-4.6 2.4-7.5 2.4-5.2 0-9.6-3.3-11.2-8l-6.6 5.1C9.5 41.1 16.2 45.5 24 45.5z" /><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.1-4.1 5.6l6.5 5.5c-.5.4 7.3-5.3 7.3-15.6 0-1.2-.1-2.4-.4-3.5z" /></svg>
            Continue with Google
          </button>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}><div style={{ flex: 1, height: 1, background: C.border }} /><span style={{ fontSize: 11, color: C.dim }}>or</span><div style={{ flex: 1, height: 1, background: C.border }} /></div>
          {mode === "signup" && <><label style={lbl}>{t("name")}</label><input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} style={{ ...inputS, marginBottom: 12, fontFamily: "'Inter',sans-serif" }} /></>}
          <label style={lbl}>{t("email")}</label><input value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} style={{ ...inputS, marginBottom: 12, fontFamily: "'Inter',sans-serif" }} />
          <label style={lbl}>{t("password")}</label><input type="password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} onKeyDown={(e) => e.key === "Enter" && doEmail()} style={{ ...inputS, fontFamily: "'Inter',sans-serif" }} />
          {err && <div style={{ marginTop: 12, padding: "9px 12px", borderRadius: 10, background: C.rose + "14", border: `1px solid ${C.rose}40`, color: C.rose, fontSize: 12.5, lineHeight: 1.4 }}>{err}</div>}
          <button disabled={!ok || busy} onClick={doEmail} style={{ ...btnP, width: "100%", padding: 13, borderRadius: 12, fontSize: 15, marginTop: 16, opacity: (ok && !busy) ? 1 : 0.4, cursor: (ok && !busy) ? "pointer" : "not-allowed" }}>{busy ? "…" : (mode === "login" ? t("login") : t("signup"))}</button>
          <button onClick={() => { setErr(""); setMode(mode === "login" ? "signup" : "login"); }} style={{ width: "100%", marginTop: 12, background: "none", border: "none", color: C.emerald, fontSize: 13, cursor: "pointer", fontWeight: 600 }}>{mode === "login" ? t("noAcct") : t("haveAcct")}</button>
        </Panel>
        {onBackHome && <button onClick={onBackHome} style={{ width: "100%", marginTop: 16, background: "none", border: "none", color: C.dim, fontSize: 12.5, cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6 }}><ChevronLeft size={14} /> Back to home</button>}
      </div>
    </div>
  );
}

/* ===== onboarding ===== */
function Onboarding({ onBack, onDone }) {
  const [step, setStep] = useState(0), [budget, setBudget] = useState(""), [risk, setRisk] = useState(null);
  const b = parseFloat(budget) || 0;
  const bubble = (x) => <div style={{ display: "flex", gap: 12, marginBottom: 18 }}><span style={{ width: 36, height: 36, borderRadius: 11, flexShrink: 0, display: "grid", placeItems: "center", background: `linear-gradient(135deg, ${C.emerald}, ${C.emeraldDim})` }}><Sparkles size={18} color="#04140f" /></span><div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: "4px 14px 14px 14px", padding: "13px 16px", fontSize: 14, color: C.text, lineHeight: 1.5 }}>{x}</div></div>;
  const goBack = () => (step === 0 ? onBack() : setStep(step - 1));
  return (
    <div style={{ minHeight: "100vh", background: C.bg, display: "grid", placeItems: "center", padding: 20, fontFamily: "'Inter',sans-serif" }}>
      <div style={{ width: "100%", maxWidth: 520 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
          <button onClick={goBack} style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "7px 12px", borderRadius: 10, border: `1px solid ${C.border}`, background: C.surface, color: C.mut, cursor: "pointer", fontSize: 13, fontWeight: 600 }}><ChevronLeft size={15} /> {t("back")}</button>
          <div style={{ marginInlineStart: "auto", display: "flex", gap: 6 }}>{[0, 1].map((i) => <span key={i} style={{ width: 26, height: 4, borderRadius: 999, background: i <= step ? C.emerald : C.border }} />)}</div>
        </div>
        {step === 0 && <>{bubble(<>{t("budgetQ")}</>)}<Panel><label style={lbl}>{t("totalBudget")}</label><input autoFocus type="number" value={budget} onChange={(e) => setBudget(e.target.value)} placeholder="10000" style={inputS} /><button disabled={!(b > 0)} onClick={() => setStep(1)} style={{ ...btnP, width: "100%", padding: 13, borderRadius: 12, marginTop: 14, fontSize: 15, opacity: b > 0 ? 1 : 0.4, cursor: b > 0 ? "pointer" : "not-allowed" }}>{t("cont")}</button></Panel></>}
        {step === 1 && <>{bubble(<>{t("riskQ")} <b>{t("fundHint")}</b></>)}<div style={{ display: "flex", flexDirection: "column", gap: 10 }}>{Object.entries(RISK).map(([k, r]) => <button key={k} onClick={() => setRisk(k)} style={{ textAlign: "start", padding: 16, borderRadius: 14, cursor: "pointer", background: risk === k ? C.emerald + "14" : C.surface, border: `1px solid ${risk === k ? C.emerald : C.border}` }}><div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}><span style={{ fontWeight: 700, color: C.text, fontSize: 15 }}>{t(r.label)}</span>{risk === k && <Check size={17} color={C.emerald} />}</div><div style={{ fontSize: 11.5, color: C.mut, marginBottom: 5 }}>{money(b * r.shortShare)} {t("planShort")} · {money(b * (1 - r.shortShare))} {t("planLong")}</div><div style={{ fontSize: 11, color: C.dim, fontFamily: "'JetBrains Mono',monospace" }}>{r.picks.short} {t("planShort")} / {r.picks.long} {t("planLong")} · max {Math.round(r.maxPct * 100)}%/pos</div></button>)}</div><button disabled={!risk} onClick={() => onDone({ risk, maxPct: RISK[risk].maxPct }, b)} style={{ ...btnP, width: "100%", padding: 13, borderRadius: 12, marginTop: 14, fontSize: 15, opacity: risk ? 1 : 0.4, cursor: risk ? "pointer" : "not-allowed" }}>{t("buildPlan")} →</button></>}
        <p style={{ fontSize: 11, color: C.dim, textAlign: "center", marginTop: 20 }}>{t("disclaimer")}</p>
      </div>
    </div>
  );
}

/* ===== asset card ===== */
function AssetCard({ a, plan, funds, watched, toggle, onOpen, onInvest }) {
  const amt = suggestFor(a, plan, funds);
  const Ic = a.cls === "crypto" ? Bitcoin : null;
  return (
    <Panel pad={16}>
      <div onClick={() => onOpen(a)} style={{ cursor: "pointer" }}>
        {a.intraday && <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 10, padding: "6px 10px", borderRadius: 9, background: C.rose + "14", border: `1px solid ${C.rose}33`, color: C.rose, fontSize: 11, fontWeight: 700 }}><AlertTriangle size={12} /> {t("riskyWarn")}</div>}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
          <div style={{ display: "flex", gap: 11, alignItems: "center" }}>
            <Ring passed={a.passed} total={a.total} status={a.status} />
            <div><div style={{ display: "flex", alignItems: "center", gap: 5, fontFamily: "'JetBrains Mono',monospace", fontWeight: 700, color: C.text, fontSize: 14 }}>{Ic && <Ic size={13} color={C.gold} />}{a.t}</div><div style={{ fontSize: 11.5, color: C.mut, maxWidth: 120, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{a.name}</div></div>
          </div>
          <button onClick={(e) => { e.stopPropagation(); toggle(a); }} style={{ background: "none", border: "none", cursor: "pointer", padding: 2 }}><Star size={17} fill={watched ? C.gold : "none"} color={watched ? C.gold : C.dim} /></button>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 12 }}>
          <div><div style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: 19, fontWeight: 600, color: C.text }}>{a.price != null ? <>{money(a.price)}{a.liveReal && <span style={{ fontSize: 9, color: C.emerald, marginInlineStart: 5, verticalAlign: "middle" }}>● {t("live")}</span>}</> : <span className="pulse" style={{ display: "inline-block", width: 74, height: 15, borderRadius: 5, background: C.surfaceHi, verticalAlign: "middle" }} />}</div><Change v={a.chg} /></div>
        </div>
        <div style={{ display: "flex", gap: 7, flexWrap: "wrap", marginBottom: 12 }}><Badge status={a.status} small /><TermPill a={a} />{a.aiReal && a.verdict && <VerdictPill v={a.verdict} score={a.aiScore} />}</div>
        {a.aiReal && a.sl != null ? (
          <div style={{ display: "flex", gap: 8, fontSize: 11, marginBottom: 12, fontFamily: "'JetBrains Mono',monospace" }}>
            <span style={{ color: C.mut }}>{t("entry")} <b style={{ color: C.text }}>{money(a.entry)}</b></span>
            <span style={{ color: C.rose }}>SL {money(a.sl)}</span>
            <span style={{ color: C.emerald }}>T1 +{a.t1Pct}%</span>
          </div>
        ) : (
          <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, marginBottom: 12, color: C.dim }}><Sparkles size={12} color={C.dim} /> {a.aiReal ? t("dailyPrices") : "Not yet analyzed"}</div>
        )}
      </div>
      <button onClick={() => onInvest(a)} disabled={a.price == null} style={{ ...btnP, width: "100%", padding: 10, borderRadius: 11, fontSize: 13, opacity: a.price == null ? 0.5 : 1, cursor: a.price == null ? "default" : "pointer" }}><Wallet size={14} /> {t("invest")}{a.price != null ? ` · ${money(amt)}` : ""}</button>
    </Panel>
  );
}

/* ===== real live chart: embedded TradingView Advanced Chart (candlesticks + line/area, all timeframes) ===== */
let _tvLoader = null;
function loadTradingView() {
  if (typeof window !== "undefined" && window.TradingView) return Promise.resolve();
  if (_tvLoader) return _tvLoader;
  _tvLoader = new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://s3.tradingview.com/tv.js";
    s.async = true;
    s.onload = resolve;
    s.onerror = reject;
    document.head.appendChild(s);
  });
  return _tvLoader;
}
function TV({ a, theme }) {
  const holder = useRef(null);
  const id = "tv_" + a.t.replace(/[^A-Za-z0-9]/g, "");
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let cancelled = false;
    setFailed(false);
    loadTradingView().then(() => {
      if (cancelled || !holder.current || !window.TradingView) return;
      holder.current.innerHTML = "";
      new window.TradingView.widget({
        container_id: id,
        symbol: tvSymbol(a),
        interval: "60",                 // 1H candles to start; user can switch timeframe in the toolbar
        timezone: "Etc/UTC",
        theme: theme === "light" ? "light" : "dark",
        style: "1",                     // candlesticks; toolbar toggles line / area
        locale: LANG === "ar" ? "ar_AE" : "en",
        hide_side_toolbar: false,
        allow_symbol_change: false,
        enable_publishing: false,
        withdateranges: true,
        autosize: true,
      });
    }).catch(() => { if (!cancelled) setFailed(true); });
    return () => { cancelled = true; };
  }, [a.t, theme]);
  return (
    <div style={{ borderRadius: 12, overflow: "hidden", border: `1px solid ${C.border}`, background: C.bg }}>
      {failed
        ? <div style={{ height: 360, display: "grid", placeItems: "center", color: C.dim, fontSize: 12.5, textAlign: "center", padding: 20 }}>Chart couldn't load — check your connection, then reopen.</div>
        : <div id={id} ref={holder} style={{ height: 360, width: "100%" }} />}
      <div style={{ padding: "7px 12px", fontSize: 11, color: C.dim, display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: `1px solid ${C.border}` }}>
        <span>{a.t} · live chart{a.aiReal && a.sl != null && Array.isArray(a.targets) ? ` · entry ${money(a.entry)} · SL ${money(a.sl)} · T1 ${money(a.targets[0])}` : ""}</span>
        <a href={`https://www.tradingview.com/chart/?symbol=${encodeURIComponent(tvSymbol(a))}`} target="_blank" rel="noreferrer" style={{ color: C.emerald, textDecoration: "none", display: "inline-flex", gap: 4, alignItems: "center" }}>Open in TradingView <ExternalLink size={11} /></a>
      </div>
    </div>
  );
}
/* ===== AI analysis panel (real, via PHP → Claude) ===== */
function AiAnalysis({ a }) {
  const [st, setSt] = useState({ loading: false, data: null, err: "" });
  const run = async () => {
    setSt({ loading: true, data: null, err: "" });
    try {
      const r = await apiAiAnalyze(a.t, a.name, a.cls);
      setSt({ loading: false, data: r.analysis, err: "" });
    } catch (e) {
      const m = String(e.message || "");
      const err = m.includes("not_configured") ? "AI isn't set up yet — add the Anthropic key."
        : m.includes("limit") ? "Daily analysis limit reached — upgrade for more."
        : m.includes("free") ? "Subscribe to use AI analysis."
        : "AI analysis failed — try again.";
      setSt({ loading: false, data: null, err });
    }
  };
  const d = st.data;
  const vColor = (v) => v === "buy" ? C.emerald : v === "avoid" ? C.rose : C.amber;
  return (
    <div style={{ marginBottom: 16 }}>
      <Section right={d ? <span style={{ fontSize: 10.5, color: C.dim, fontStyle: "italic" }}>AI · not advice</span> : null}><span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><Sparkles size={13} color={C.emerald} /> AI analysis</span></Section>
      {!d && <button onClick={run} disabled={st.loading} style={{ ...btnP, width: "100%", padding: 12, borderRadius: 12, fontSize: 14, opacity: st.loading ? 0.6 : 1 }}>{st.loading ? <><RefreshCw size={15} className="pulse" /> Researching…</> : <><Sparkles size={15} /> Run AI analysis</>}</button>}
      {st.err && <div style={{ marginTop: 10, padding: "9px 12px", borderRadius: 10, background: C.rose + "14", border: `1px solid ${C.rose}40`, color: C.rose, fontSize: 12.5 }}>{st.err}</div>}
      {d && (
        <Panel pad={16}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
            <span style={{ padding: "5px 12px", borderRadius: 999, fontWeight: 800, fontSize: 12, textTransform: "uppercase", letterSpacing: ".04em", color: vColor(d.verdict), background: vColor(d.verdict) + "18", border: `1px solid ${vColor(d.verdict)}40` }}>{d.verdict || "—"}</span>
            {typeof d.score === "number" && <div style={{ display: "flex", alignItems: "baseline", gap: 4 }}><span style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, fontSize: 20, color: C.text }}>{d.score}</span><span style={{ fontSize: 11, color: C.dim }}>/100</span></div>}
            <button onClick={run} title="Refresh" style={{ marginInlineStart: "auto", background: "none", border: "none", color: C.mut, cursor: "pointer" }}><RefreshCw size={14} /></button>
          </div>
          {d.summary && <div style={{ fontSize: 13.5, color: C.text, lineHeight: 1.55, marginBottom: 12 }}>{d.summary}</div>}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 8, marginBottom: 12 }}>
            {[["Forecast", d.forecast], ["Valuation", d.valuation], ["P/E", d.pe], ["Cash flow", d.cashflow], ["Assets vs liab.", d.assetsVsLiabilities]].filter(([, v]) => v).map(([k, v]) => (
              <div key={k} style={{ padding: "8px 10px", borderRadius: 9, background: C.bg, border: `1px solid ${C.border}` }}><div style={{ fontSize: 10.5, color: C.dim }}>{k}</div><div style={{ fontSize: 12.5, fontWeight: 600, color: C.text }}>{v}</div></div>
            ))}
          </div>
          {d.whyMoved && <div style={{ fontSize: 12, color: C.mut, marginBottom: 6 }}><b style={{ color: C.dim }}>Why it moved:</b> {d.whyMoved}</div>}
          {d.news && <div style={{ fontSize: 12, color: C.mut, marginBottom: 10 }}><b style={{ color: C.dim }}>News:</b> {d.news}</div>}
          {Array.isArray(d.sources) && d.sources.length > 0 && <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>{d.sources.slice(0, 5).map((s, i) => <a key={i} href={s} target="_blank" rel="noreferrer" style={{ fontSize: 11, color: C.emerald, textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 3, border: `1px solid ${C.border}`, borderRadius: 7, padding: "3px 8px" }}>source {i + 1} <ExternalLink size={10} /></a>)}</div>}
        </Panel>
      )}
    </div>
  );
}

function Drawer({ a, plan, funds, theme, onClose, watched, toggle, onInvest }) {
  if (!a) return null;
  const amt = suggestFor(a, plan, funds);
  const hasLevels = a.aiReal && a.sl != null && Array.isArray(a.targets);
  const gainT1 = a.t1Pct != null ? amt * (a.t1Pct / 100) : 0;
  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(4,7,11,.66)", backdropFilter: "blur(3px)", zIndex: 60, display: "flex", justifyContent: LANG === "ar" ? "flex-start" : "flex-end" }}>
      <div onClick={(e) => e.stopPropagation()} className="drawer" style={{ width: "min(560px,100%)", height: "100%", background: C.bg2, borderInlineStart: `1px solid ${C.border}`, overflowY: "auto", padding: 24 }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
          <div><div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 18, fontWeight: 700, color: C.text }}>{a.t}</div><div style={{ fontSize: 12.5, color: C.mut }}>{a.name} · {a.sector}</div></div>
          <button onClick={onClose} style={{ background: "none", border: "none", color: C.mut, cursor: "pointer" }}><X size={20} /></button>
        </div>
        {a.intraday && <div style={{ display: "flex", gap: 8, padding: "11px 13px", borderRadius: 11, background: C.rose + "14", border: `1px solid ${C.rose}40`, color: C.rose, fontSize: 12.5, fontWeight: 600, marginBottom: 14 }}><AlertTriangle size={16} /> {t("riskyWarn")}</div>}
        <div style={{ display: "flex", alignItems: "baseline", gap: 12, marginBottom: 16 }}><span style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: 28, fontWeight: 600, color: C.text }}>{a.price != null ? money(a.price) : <span className="pulse" style={{ display: "inline-block", width: 100, height: 22, borderRadius: 6, background: C.surfaceHi }} />}</span><Change v={a.chg} size={15} />{a.liveReal && <span style={{ fontSize: 11, color: C.emerald }}>● {t("live")}</span>}</div>
        <div style={{ marginBottom: 16 }}><TV a={a} theme={theme} /></div>
        <AiAnalysis a={a} />
        {hasLevels ? <>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10, marginBottom: 16 }}>
            {[[t("entry"), money(a.entry), C.text], [t("stopLoss"), money(a.sl), C.rose], [`${t("risk")}`, `-${a.slPct}%`, C.rose]].map(([l, v, col]) => <div key={l} style={{ padding: 12, borderRadius: 11, background: C.surface, border: `1px solid ${C.border}` }}><div style={{ fontSize: 11, color: C.dim }}>{l}</div><div style={{ fontFamily: "'JetBrains Mono',monospace", fontWeight: 700, color: col, fontSize: 15 }}>{v}</div></div>)}
          </div>
          <Section>{t("targets")}</Section>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10, marginBottom: 16 }}>
            {a.targets.map((tg, i) => <div key={i} style={{ padding: 12, borderRadius: 11, background: C.emerald + "10", border: `1px solid ${C.emerald}2b` }}><div style={{ fontSize: 11, color: C.emerald }}>T{i + 1} +{(a.t1Pct * [1, 1.8, 2.7][i]).toFixed(1)}%</div><div style={{ fontFamily: "'JetBrains Mono',monospace", fontWeight: 700, color: C.text, fontSize: 15 }}>{money(tg)}</div></div>)}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 14, padding: 16, borderRadius: 14, marginBottom: 16, background: `linear-gradient(120deg, ${C.emerald}1e, ${C.emerald}0a)`, border: `1px solid ${C.emerald}3a` }}>
            <span style={{ width: 42, height: 42, borderRadius: 12, background: C.emerald + "22", display: "grid", placeItems: "center", color: C.emerald }}><Target size={20} /></span>
            <div><div style={{ fontSize: 12, color: C.mut }}>{t("invest")}{a.rr != null ? ` · R:R ${a.rr}` : ""}</div><div style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: 24, fontWeight: 700, color: C.emerald }}>{money(amt)}</div><div style={{ fontSize: 11, color: C.dim }}>+{money(gainT1)} at T1</div></div>
          </div>
        </> : <div style={{ display: "flex", gap: 8, padding: "12px 14px", borderRadius: 12, background: C.surface, border: `1px solid ${C.border}`, color: C.mut, fontSize: 12.5, marginBottom: 16, alignItems: "center" }}><Sparkles size={15} color={C.emerald} /> Run the AI analysis above to get entry, stop-loss and targets for {a.t}.</div>}
        {a.aiReal && a.news && <Panel pad={16} style={{ marginBottom: 16 }}><div style={{ display: "flex", gap: 12 }}><span style={{ fontSize: 11, fontWeight: 700, color: C.dim, width: 74, flexShrink: 0, textTransform: "uppercase" }}>{t("news")}</span><span style={{ fontSize: 13, color: C.text }}>{a.news}</span></div></Panel>}
        <Section right={<Badge status={a.status} small />}>{t("compliant")} · {a.total} sources</Section>
        <div style={{ display: "flex", gap: 8, padding: "9px 11px", borderRadius: 9, background: C.amber + "10", border: `1px solid ${C.amber}30`, color: C.amber, fontSize: 11.5, lineHeight: 1.45, marginBottom: 12 }}><AlertTriangle size={14} style={{ flexShrink: 0, marginTop: 1 }} /><span>{LANG === "ar" ? "الفرز من مصفّى وزويا ويقين — إرشاد وليس حكمًا شرعيًا. تحقّق بنفسك." : "Screening from Musaffa, Zoya & Yaqeen — guidance, not a religious ruling. Verify independently."}{complianceNote(a.t) ? ` · ${complianceNote(a.t)}` : ""}</span></div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 16 }}>{a.sources.map((s) => { const ok = s.ruling === "halal", bad = s.ruling === "haram", unk = s.ruling === "unknown", col = ok ? C.emerald : bad ? C.rose : unk ? C.dim : C.amber; return <div key={s.name} style={{ display: "flex", justifyContent: "space-between", padding: "8px 11px", borderRadius: 10, background: C.bg, border: `1px solid ${C.border}` }}><span style={{ fontSize: 13, color: C.text }}>{s.name}</span><span style={{ display: "inline-flex", gap: 5, alignItems: "center", fontSize: 12, fontWeight: 600, color: col }}>{ok ? <ShieldCheck size={13} /> : unk ? <Info size={13} /> : <ShieldAlert size={13} />} {ok ? "Halal" : bad ? "Not compliant" : unk ? "Not rated" : t("doubtful")}</span></div>; })}</div>
        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={() => toggle(a)} style={{ flex: 1, padding: 13, borderRadius: 12, border: `1px solid ${watched ? C.border : C.gold}`, background: watched ? "transparent" : C.gold + "14", color: watched ? C.mut : C.gold, fontWeight: 700, fontSize: 14, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>{watched ? <><Check size={16} /> {t("watchlist")}</> : <><Star size={16} /> {t("watchlist")}</>}</button>
          <button onClick={() => onInvest(a)} style={{ ...btnP, flex: 2, padding: 13, borderRadius: 12, fontSize: 14 }}><Wallet size={16} /> {t("invest")}</button>
        </div>
      </div>
    </div>
  );
}

/* ===== modals ===== */
const Modal = ({ children, onClose }) => <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(4,7,11,.7)", backdropFilter: "blur(3px)", zIndex: 70, display: "grid", placeItems: "center", padding: 20 }}><div onClick={(e) => e.stopPropagation()} style={{ width: "100%", maxWidth: 420, background: C.bg2, border: `1px solid ${C.borderHi}`, borderRadius: 18, padding: 24 }}>{children}</div></div>;

/* ===== sample news + earnings (rotate daily, dated to today) ===== */
const NEWS_POOL = [
  "Fed holds rates steady, signals patience on cuts", "Chip demand stays strong into next quarter", "Halal ETFs see record inflows this month",
  "Bitcoin reclaims a key level after ETF inflows", "Energy names rally on supply concerns", "Cloud spending accelerates across big tech",
  "Consumer staples steady as inflation cools", "AI capex guidance lifts semiconductor names", "Healthcare rotation gathers pace",
  "Retail earnings beat on resilient demand", "Sharia-screened funds broaden asset coverage", "Gold holds near highs as yields dip",
];
const EARN_POOL = [["NVDA", 3], ["AAPL", 6], ["MSFT", 8], ["COST", 11], ["ADBE", 14], ["CRM", 4], ["AMD", 9], ["LLY", 12], ["WMT", 5], ["ORCL", 7]];
const rotate = (arr, n) => { const k = ((n % arr.length) + arr.length) % arr.length; return arr.slice(k).concat(arr.slice(0, k)); };

/* =================================================================== */
const NAV = [["dashboard", LayoutDashboard], ["shortTerm", Zap], ["longTerm", TrendingUp], ["watchlist", Star], ["myInv", Briefcase], ["history", Clock], ["settings", Settings]];

export default function App() {
  const [theme, setTheme] = useState("dark");
  const [lang, setLang] = useState("en");
  const [curCode, setCurCode] = useState("USD");
  CUR = { code: curCode, rate: curCode === "AED" ? AED : 1 }; LANG = lang;

  const [stage, setStage] = useState("loading");   // loading → landing → auth → onboarding → app
  const [authMode, setAuthMode] = useState("signup");
  const hydratedRef = useRef(false);
  const [user, setUser] = useState("");
  const [profile, setProfile] = useState(null);
  const [funds, setFunds] = useState(0);            // CASH available (free funds)
  const [seed, setSeed] = useState(0);
  const [poolDay, setPoolDay] = useState(-1);
  const [pool, setPool] = useState([]);
  const [watch, setWatch] = useState({}); const [watchOrder, setWatchOrder] = useState([]);
  const [invs, setInvs] = useState([]);             // active positions: {amount=cost, base, entry, ...}
  const [history, setHistory] = useState([]);       // sold positions
  const [realized, setRealized] = useState(0);
  const [view, setView] = useState("dashboard");
  const [open, setOpen] = useState(null);
  const [navOpen, setNavOpen] = useState(false);
  const [showRisky, setShowRisky] = useState(false);
  const [showAllShort, setShowAllShort] = useState(false); const [showAllLong, setShowAllLong] = useState(false);
  const [filterClass, setFilterClass] = useState("all"); const [filterComp, setFilterComp] = useState("compliant"); const [q, setQ] = useState("");
  const [compLoaded, setCompLoaded] = useState(false);   // real halal rulings loaded
  const [catLoaded, setCatLoaded] = useState(0);         // bumps when the asset catalog is loaded from the API
  const [aiLoaded, setAiLoaded] = useState(0);           // bumps when shared AI picks are (re)loaded
  const [investModal, setInvestModal] = useState(null); const [otherModal, setOtherModal] = useState(false);
  const [planModal, setPlanModal] = useState(false);
  const [invSearch, setInvSearch] = useState("");
  const [toast, setToast] = useState(null);
  const [tick, setTick] = useState(0);
  const [tier, setTier] = useState("free");            // free | plan1 | plan2 | plan3
  const [usage, setUsage] = useState({ perDay: 0, used: 0 });
  const [plans, setPlans] = useState(null);            // plan catalog from server
  const [plansOpen, setPlansOpen] = useState(false);
  const [serverTrial, setServerTrial] = useState(["AAPL", "BTC"]); // trial stocks (admin-editable, from server)
  const [disabledSyms, setDisabledSyms] = useState([]);            // assets the admin hid app-wide
  const [announcement, setAnnouncement] = useState("");           // optional admin banner
  const TRIAL = serverTrial;                            // stocks shown to free users

  const plan = useMemo(() => computePlan(funds, profile), [funds, profile]);
  const flash = (m) => { setToast(m); setTimeout(() => setToast(null), 2400); };

  /* live prices */
  const [live, setLive] = useState({});          // { SYM: price } — updated by REST snapshot + live websockets
  const [liveChg, setLiveChg] = useState({});    // { SYM: realDailyPercent }
  const [liveAt, setLiveAt] = useState(null);
  const [liveBusy, setLiveBusy] = useState(false);
  const [news, setNews] = useState([]);          // real market-news headlines
  const [earnings, setEarnings] = useState([]);  // real upcoming earnings dates
  const liveLock = useRef(false);                // synchronous guard: never run two refresh passes at once
  const dec = (v) => +v.toFixed(v < 5 ? 4 : 2);
  const refreshLive = async (tickers) => {
    if (liveLock.current || !tickers.length) return;
    liveLock.current = true;
    setLiveBusy(true);
    try {
      const raw = await fetchLivePrices(tickers.slice(0, 50));   // { SYM: {p, chg} }
      const prices = {}, chgs = {};
      for (const k in raw) { prices[k] = dec(raw[k].p); chgs[k] = raw[k].chg; }
      if (Object.keys(prices).length) { setLive((l) => ({ ...l, ...prices })); setLiveChg((c) => ({ ...c, ...chgs })); setLiveAt(Date.now()); }
    } catch (e) { /* keep estimates */ }
    liveLock.current = false;
    setLiveBusy(false);
  };
  // overlay the real live price. No live price yet -> price stays null (card shows a skeleton).
  // Trade levels (sl/targets/rr) only exist when there's BOTH a live price and a real AI analysis.
  const withLive = (a) => {
    const p = live[a.t]; if (!p) return a;
    const price = dec(p);
    const chg = liveChg[a.t] != null ? liveChg[a.t] : a.chg;   // real daily % when we have it
    const out = { ...a, price, base: price, chg, entry: price, liveReal: true };
    if (a.aiReal && a.slPct != null && a.t1Pct != null) {
      out.sl = dec(price * (1 - a.slPct / 100));
      out.targets = [1, 1.8, 2.7].map((m) => dec(price * (1 + (a.t1Pct * m) / 100)));
      out.rr = a.slPct > 0 ? +(a.t1Pct / a.slPct).toFixed(1) : null;
    }
    return out;
  };
  const curOf = (i) => live[i.t] || i.entry;   // owned positions: real live price, else the purchase price (P/L 0) until it loads

  const isFree = tier === "free" || !tier;
  // permissible universe = catalog minus anything any source rules haram (or flagged business-haram), minus admin-hidden assets
  const permissibleUniverse = () => BASE.filter((b) => !isHaramTicker(b.t) && b.flag !== "haram" && !disabledSyms.includes(b.t));
  // build the pick pool (no quota). free users get only the trial stocks (also haram-filtered)
  const buildPool = (universe) => {
    const src = universe || (isFree ? permissibleUniverse().filter((b) => TRIAL.includes(b.t)) : permissibleUniverse());
    setPoolDay(DAY());
    setSeed((n) => { const ns = n + 1; setPool(src.map((b) => genAsset(b))); return ns; });
  };
  // the "Analyze" button: free users are pushed to upgrade; paid users are metered server-side
  const [analyzing, setAnalyzing] = useState(false);
  const runAnalyze = async () => {
    if (analyzing) return;
    if (isFree) { setPlansOpen(true); flash("Subscribe to run an analysis"); return; }
    setAnalyzing(true);
    try {
      const r = await apiAnalyze();                       // server meters the daily quota
      setUsage((u) => ({ ...u, used: r.used != null ? r.used : u.used + 1 }));
      buildPool();                                        // regenerate the 50 picks
      const ts = [...new Set([...pool.map((a) => a.t), ...invs.map((i) => i.t)])];
      if (ts.length) refreshLive(ts);                     // pull fresh live prices
      flash(r.remaining != null ? `Analysis complete ✓ · ${r.remaining} left today` : "Analysis complete ✓");
    } catch (e) {
      const m = String(e.message || "");
      if (m.includes("no_analysis_on_free")) { setPlansOpen(true); flash("Subscribe to run an analysis"); }
      else if (m.includes("daily_limit_reached")) flash("Daily analysis limit reached — upgrade for more");
      else flash("Analysis failed — try again");
    }
    setAnalyzing(false);
  };

  useEffect(() => { if (stage !== "app") return; const timer = setInterval(() => setTick((x) => x + 1), 300000); return () => clearInterval(timer); }, [stage]);
  useEffect(() => { if (stage === "app" && pool.length && poolDay !== DAY()) buildPool(); }, [tick, stage]); // daily price/news refresh (no quota)
  useEffect(() => { if (stage === "app") buildPool(); }, [stage, tier, compLoaded, catLoaded, aiLoaded, disabledSyms, serverTrial]); // auto-load picks on entry; rebuild when catalog/tier/compliance/AI picks/admin settings resolve
  useEffect(() => { // REST snapshot: instant prices + real daily % after each analysis and every 5 min (also the websocket fallback)
    if (stage !== "app") return;
    const ts = [...new Set([...pool.map((a) => a.t), ...invs.map((i) => i.t)])];
    if (ts.length) refreshLive(ts);
  }, [seed, tick, stage]);

  useEffect(() => { if (stage === "app") fetchMarketNews().then((n) => { if (n.length) setNews(n); }); }, [stage, tick]); // real news
  useEffect(() => { if (stage === "app") getEarnings().then((r) => { if (r && r.earnings) setEarnings(r.earnings); }).catch(() => {}); }, [stage]); // real earnings
  useEffect(() => { if (stage === "app") getAiPicks().then((d) => { if (d && d.picks) { AI_PICKS = d.picks; setAiLoaded((x) => x + 1); } }).catch(() => {}); }, [stage, tick]); // shared AI picks (refresh as batch fills)
  useEffect(() => { if (stage === "app") getCatalog().then((d) => { if (d && Array.isArray(d.assets)) { BASE = d.assets; setCatLoaded((x) => x + 1); } }).catch(() => {}); }, [stage]); // the asset catalog (from catalog.php)

  useEffect(() => { // real-time streaming: Finnhub WS (stocks) + Coinbase WS (crypto, 24/7, no Binance, no key)
    if (stage !== "app") return;
    const stockSyms = [...new Set([...pool.filter((a) => a.cls !== "crypto").map((a) => a.t), ...invs.filter((i) => i.cls !== "crypto").map((i) => i.t)])];
    const cryptoSyms = [...new Set([...pool.filter((a) => a.cls === "crypto").map((a) => a.t), ...invs.filter((i) => i.cls === "crypto").map((i) => i.t)])];
    if (!stockSyms.length && !cryptoSyms.length) return;
    const sockets = [];
    const buf = {}, chgBuf = {}; let dirty = false;
    const flush = setInterval(() => {
      if (!dirty) return; dirty = false;
      const ps = { ...buf }, cs = { ...chgBuf };
      setLive((l) => ({ ...l, ...ps }));
      if (Object.keys(cs).length) setLiveChg((c) => ({ ...c, ...cs }));
      setLiveAt(Date.now());
    }, 1000);
    if (stockSyms.length) {
      try {
        const ws = new WebSocket(`wss://ws.finnhub.io?token=${FINNHUB_KEY}`);
        ws.onopen = () => stockSyms.forEach((s) => ws.send(JSON.stringify({ type: "subscribe", symbol: s })));
        ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.type === "trade" && Array.isArray(m.data)) for (const tr of m.data) if (isFinite(tr.p) && tr.p > 0) { buf[tr.s] = dec(tr.p); dirty = true; } };
        sockets.push(ws);
      } catch (e) { /* REST keeps prices flowing */ }
    }
    if (cryptoSyms.length) {
      try {
        const ws = new WebSocket("wss://ws-feed.exchange.coinbase.com");
        ws.onopen = () => ws.send(JSON.stringify({ type: "subscribe", product_ids: cryptoSyms.map((s) => `${s}-USD`), channels: ["ticker"] }));
        ws.onmessage = (e) => {
          const m = JSON.parse(e.data);
          if (m.type === "ticker" && m.product_id && m.price) {
            const sym = m.product_id.split("-")[0], p = parseFloat(m.price);
            if (isFinite(p) && p > 0) { buf[sym] = dec(p); dirty = true; if (isFinite(+m.open_24h) && +m.open_24h > 0) chgBuf[sym] = +(((p / +m.open_24h) - 1) * 100).toFixed(2); }
          }
        };
        sockets.push(ws);
      } catch (e) { /* REST keeps prices flowing */ }
    }
    return () => { clearInterval(flush); sockets.forEach((ws) => { try { ws.close(); } catch (e) {} }); };
  }, [seed, stage]);

  /* hydrate app state from the DB after Firebase reports a signed-in user */
  const hydrate = (s) => {
    if (s.profile) {
      if (s.profile.risk) setProfile({ risk: s.profile.risk, maxPct: RISK[s.profile.risk] ? RISK[s.profile.risk].maxPct : 0.15 });
      setFunds(s.profile.funds || 0);
      setRealized(s.profile.realized || 0);
      if (s.profile.theme) setTheme(s.profile.theme);
      if (s.profile.lang) setLang(s.profile.lang);
      if (s.profile.currency) setCurCode(s.profile.currency);
    }
    setInvs(s.investments || []);
    setHistory(s.history || []);
    const w = {}, order = [];
    (s.watchlist || []).forEach((it) => { if (it.snapshot) { w[it.symbol] = it.snapshot; order.push(it.symbol); } });
    setWatch(w); setWatchOrder(order);
    if (s.subscription) { setTier(s.subscription.tier || "free"); setUsage({ perDay: s.subscription.perDay || 0, used: s.subscription.usedToday || 0 }); }
    if (s.plans) setPlans(s.plans);
    if (Array.isArray(s.trialStocks) && s.trialStocks.length) setServerTrial(s.trialStocks);
    setDisabledSyms(Array.isArray(s.disabledSymbols) ? s.disabledSymbols : []);
    setAnnouncement(typeof s.announcement === "string" ? s.announcement : "");
    setStage(s.profile && s.profile.onboarded ? "app" : "onboarding");
  };
  const resetLocal = () => {
    hydratedRef.current = false;
    setProfile(null); setFunds(0); setRealized(0); setInvs([]); setHistory([]);
    setWatch({}); setWatchOrder([]); setPool([]); setSeed(0); setLive({}); setLiveChg({});
    setUser(""); setStage("landing");
  };
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        setUser(fbUser.displayName || (fbUser.email ? fbUser.email.split("@")[0] : "You"));
        try { const s = await getState(); hydrate(s); } catch (e) { setStage("onboarding"); }
        hydratedRef.current = true;
      } else { resetLocal(); }
    });
    return () => unsub();
  }, []);

  /* persist UI settings once hydrated */
  useEffect(() => {
    if (hydratedRef.current && auth.currentUser) saveProfile({ theme, lang, currency: curCode }).catch(() => {});
  }, [theme, lang, curCode]);

  /* load real Sharia rulings once */
  useEffect(() => {
    getCompliance().then((d) => { if (d && d.rulings) COMPLIANCE = d.rulings; }).catch(() => {}).finally(() => setCompLoaded(true));
  }, []);

  const choosePlan = async (plan) => {
    try { const r = await createCheckout(plan); if (r && r.url) window.location.href = r.url; }
    catch (e) { const m = String(e.message || ""); flash(m.includes("not_configured") ? "Payments not set up yet — add Stripe keys" : "Checkout failed"); }
  };

  /* returning from Stripe checkout */
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const c = params.get("checkout"), sid = params.get("session_id");
    if (c === "success") {
      flash("Payment received — activating your plan…");
      const activate = async () => {
        try { if (sid) await verifyCheckout(sid); } catch (e) {}
        try { const s = await getState(); if (s.subscription) { setTier(s.subscription.tier); setUsage({ perDay: s.subscription.perDay, used: s.subscription.usedToday }); if (s.subscription.tier !== "free") flash("Plan active ✓"); } } catch (e) {}
      };
      // wait until Firebase auth is ready so verifyCheckout has a token
      const iv = setInterval(() => { if (auth.currentUser) { clearInterval(iv); activate(); } }, 400);
      setTimeout(() => clearInterval(iv), 12000);
      window.history.replaceState({}, "", window.location.pathname);
    } else if (c === "cancel") { flash("Checkout canceled"); window.history.replaceState({}, "", window.location.pathname); }
  }, []);

  const isW = (t2) => watchOrder.includes(t2);
  const toggle = (a) => {
    if (isW(a.t)) {
      setWatchOrder((o) => o.filter((x) => x !== a.t)); setWatch((m) => { const n = { ...m }; delete n[a.t]; return n; });
      apiWatch("remove", a.t).catch(() => {});
    } else {
      setWatch((m) => ({ ...m, [a.t]: a })); setWatchOrder((o) => [...o, a.t]); flash(`${a.t} ★`);
      apiWatch("add", a.t, a).catch(() => {});
    }
  };

  const investedCost = invs.reduce((s, i) => s + i.amount, 0);
  const investedValue = invs.reduce((s, i) => s + i.amount * (curOf(i) / i.entry), 0);
  const openPL = investedValue - investedCost;
  const totalProfit = realized + openPL;
  const totalWealth = funds + investedValue;
  const freeFunds = funds;
  const shortCost = invs.filter((i) => i.term === "short").reduce((s, i) => s + i.amount, 0);
  const longCost = invs.filter((i) => i.term !== "short").reduce((s, i) => s + i.amount, 0);
  const weekLeft = Math.max(0, plan ? plan.shortPool - shortCost : 0);
  const monthLeft = Math.max(0, plan ? plan.longPool - longCost : 0);

  const doInvest = async (a, amount, sl, tg) => {
    if (amount > funds + 0.01) { flash(t("freeFunds") + " ✗"); return; }
    const base = a.base || a.entry || a.price, entry = a.entry || a.price;
    try {
      const r = await apiInvest({ symbol: a.t, name: a.name, cls: a.cls, term: a.term || "short", amount, base, entry, sl, target: tg, external: a.external ? 1 : 0 });
      setInvs((iv) => [...iv, { id: r.id, t: a.t, name: a.name, cls: a.cls, term: a.term || "short", amount, base, entry, sl, target: tg, external: a.external }]);
      setFunds(r.funds);
      flash(`${money(amount)} → ${a.t}`); setInvestModal(null); setOtherModal(false);
    } catch (e) { flash("Save failed ✗"); }
  };
  const sellInv = async (id) => {
    const i = invs.find((x) => x.id === id); if (!i) return;
    const sellPrice = curOf(i);
    try {
      const r = await apiSell(id, sellPrice);
      setInvs((iv) => iv.filter((x) => x.id !== id));
      setFunds((f) => f + r.value); setRealized((rz) => rz + r.pl);
      setHistory((h) => [{ ...i, id: r.historyId, sellPrice, value: r.value, pl: r.pl, date: Date.now() }, ...h]);
      flash(`${t("sold")} ${i.t} · ${r.pl >= 0 ? "+" : ""}${money(r.pl)}`);
    } catch (e) { flash("Sell failed ✗"); }
  };
  const delInv = async (id) => {
    const i = invs.find((x) => x.id === id); if (!i) return;
    try { await apiDelete(id); setInvs((iv) => iv.filter((x) => x.id !== id)); setFunds((f) => f + i.amount); }
    catch (e) { flash("Delete failed ✗"); }
  };

  const applyFilters = (arr) => arr.filter((a) => (filterClass === "all" || a.cls === filterClass) && (filterComp === "all" || a.status === filterComp) && (!q || a.t.toLowerCase().includes(q.toLowerCase()) || a.name.toLowerCase().includes(q.toLowerCase())));
  const livePool = useMemo(() => pool.map(withLive), [pool, live]);
  // analyzed assets show on their real term; un-analyzed (no horizon yet) show on BOTH pages.
  // Best picks (analyzed, higher score) sort to the top; un-analyzed fill "show all".
  const bestOf = (term) => applyFilters(livePool.filter((a) => (a.term === term || !a.aiReal) && (term !== "short" || showRisky || !a.intraday))).sort((x, y) => y.confidence - x.confidence);

  if (stage === "loading") return <Root theme={theme} lang={lang}><div style={{ minHeight: "100vh", background: C.bg, display: "grid", placeItems: "center", color: C.mut, fontFamily: "'Inter',sans-serif" }}><div style={{ display: "flex", alignItems: "center", gap: 10 }}><RefreshCw size={18} className="pulse" /> Loading…</div></div></Root>;
  if (stage === "landing") return <Root theme={theme} lang={lang}><Landing onGetStarted={() => { setAuthMode("signup"); setStage("auth"); }} onLogin={() => { setAuthMode("login"); setStage("auth"); }} /></Root>;
  if (stage === "auth") return <Root theme={theme} lang={lang}><Auth initialMode={authMode} onBackHome={() => setStage("landing")} /></Root>;
  if (stage === "onboarding") return <Root theme={theme} lang={lang}><Onboarding onBack={() => fbLogout()} onDone={async (p, b) => { setProfile(p); setFunds(b); setStage("app"); try { await saveProfile({ risk: p.risk, funds: b, onboarded: 1 }); } catch (e) {} }} /></Root>;

  const FilterBar = () => (
    <Panel pad={14} style={{ marginBottom: 16 }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 14, alignItems: "center" }}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6, color: C.mut, fontSize: 13, fontWeight: 600 }}><Filter size={15} /> {t("filters")}</span>
        <Chips value={filterClass} set={setFilterClass} opts={[["all", t("all")], ["stock", t("stocks")], ["crypto", t("crypto")]]} />
        <span style={{ width: 1, height: 20, background: C.border }} />
        <Chips value={filterComp} set={setFilterComp} opts={[["all", t("all")], ["compliant", t("compliant")], ["doubtful", t("doubtful")]]} />
        <div style={{ marginInlineStart: "auto", position: "relative" }}><Search size={14} color={C.dim} style={{ position: "absolute", insetInlineStart: 11, top: "50%", transform: "translateY(-50%)" }} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("search")} style={{ padding: "8px 12px 8px 32px", borderRadius: 10, border: `1px solid ${C.border}`, background: C.bg, color: C.text, fontSize: 13, outline: "none" }} /></div>
      </div>
    </Panel>
  );
  const TermPage = ({ term }) => {
    const showAll = term === "short" ? showAllShort : showAllLong; const setShowAll = term === "short" ? setShowAllShort : setShowAllLong;
    const best = bestOf(term); const picks = plan.picks[term === "short" ? "short" : "long"]; const shown = showAll ? best : best.slice(0, picks);
    return (
      <>
        <FilterBar />
        {term === "short" && <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14, flexWrap: "wrap", gap: 10 }}>
          <BudgetLeftPill label={t("weekLeft")} left={weekLeft} total={plan.shortPool} col={C.blue} wide />
          <button onClick={() => setShowRisky((v) => !v)} style={{ padding: "9px 15px", borderRadius: 11, border: `1px solid ${showRisky ? C.rose : C.border}`, background: showRisky ? C.rose + "16" : C.surface, color: showRisky ? C.rose : C.mut, fontWeight: 700, fontSize: 12.5, cursor: "pointer", display: "inline-flex", gap: 7, alignItems: "center" }}><Eye size={14} /> {t("revealRisky")}</button>
        </div>}
        {term === "long" && <div style={{ marginBottom: 14 }}><BudgetLeftPill label={t("monthLeft")} left={monthLeft} total={plan.longPool} col={C.gold} wide /></div>}
        {shown.length === 0 ? <Panel><Empty title="No picks match your filters" sub="Try the Compliant / All toggle, or clear the search." /></Panel> : <>
          <Section right={<button onClick={() => setShowAll((v) => !v)} style={{ background: "none", border: "none", color: C.emerald, fontSize: 12.5, fontWeight: 600, cursor: "pointer" }}>{showAll ? t("bestPicks") : `${t("showAll")} (${best.length})`}</button>}>{showAll ? t("all") : `${t("bestPicks")} · ${picks}`}</Section>
          <div className="grid">{shown.map((a) => <AssetCard key={a.t} a={a} plan={plan} funds={freeFunds} watched={isW(a.t)} toggle={toggle} onOpen={setOpen} onInvest={setInvestModal} />)}</div>
        </>}
      </>
    );
  };

  return (
    <Root theme={theme} lang={lang}>
      <div style={{ fontFamily: "'Inter',sans-serif", background: C.bg, color: C.text, minHeight: "100vh", display: "flex" }}>
        <aside className={"sidebar" + (navOpen ? " on" : "")} style={{ background: C.bg2, borderInlineEnd: `1px solid ${C.border}`, padding: "22px 16px", display: "flex", flexDirection: "column", flexShrink: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "0 6px 22px" }}><span style={{ width: 34, height: 34, borderRadius: 10, display: "grid", placeItems: "center", background: `linear-gradient(135deg, ${C.emerald}, ${C.emeraldDim})` }}><ShieldCheck size={19} color="#04140f" /></span><div><div style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, fontSize: 15.5, color: C.text }}>HalalTradingPulse</div><div style={{ fontSize: 10.5, color: C.dim }}>{t("tagline")}</div></div></div>
          <nav style={{ display: "flex", flexDirection: "column", gap: 3, flex: 1 }}>{NAV.map(([id, Ic]) => { const active = view === id; return <button key={id} className="navbtn" onClick={() => { setView(id); setNavOpen(false); }} style={{ display: "flex", alignItems: "center", gap: 11, padding: "10px 12px", borderRadius: 10, border: "none", cursor: "pointer", fontSize: 13.5, fontWeight: 600, textAlign: "start", background: active ? C.surfaceHi : "transparent", color: active ? C.text : C.mut, borderInlineStart: active ? `2px solid ${C.emerald}` : "2px solid transparent" }}><Ic size={17} color={active ? C.emerald : C.mut} /> {t(id)}{id === "myInv" && invs.length > 0 && <span style={{ marginInlineStart: "auto", fontSize: 11, fontWeight: 700, color: C.emerald, background: C.emerald + "1e", borderRadius: 999, padding: "1px 7px" }}>{invs.length}</span>}</button>; })}</nav>
          <div style={{ marginTop: "auto", paddingTop: 14, borderTop: `1px solid ${C.border}` }}>
            <FundRow label={t("funds")} value={money(totalWealth)} col={C.text} onEdit={() => setPlanModal(true)} />
            <FundRow label={t("freeFunds")} value={money(freeFunds)} col={C.emerald} />
            <FundRow label={t("profit")} value={(totalProfit >= 0 ? "+" : "") + money(totalProfit)} col={totalProfit >= 0 ? C.emerald : C.rose} />
          </div>
        </aside>
        <div className={"overlay" + (navOpen ? " on" : "")} onClick={() => setNavOpen(false)} />

        <main style={{ flex: 1, minWidth: 0, height: "100vh", overflowY: "auto" }}>
          {announcement ? <div style={{ background: C.emerald + "18", borderBottom: `1px solid ${C.emerald}40`, color: C.emerald, padding: "9px 20px", fontSize: 13, fontWeight: 600, textAlign: "center" }}>{announcement}</div> : null}
          <header style={{ position: "sticky", top: 0, zIndex: 30, background: "var(--headerBg)", backdropFilter: "blur(10px)", borderBottom: `1px solid ${C.border}`, padding: "14px 20px", display: "flex", alignItems: "center", gap: 14 }}>
            <button className="hamburger" onClick={() => setNavOpen(true)} style={{ display: "none", placeItems: "center", width: 36, height: 36, borderRadius: 9, border: `1px solid ${C.border}`, background: C.surface, color: C.text, cursor: "pointer" }}><Menu size={18} /></button>
            <h1 style={{ margin: 0, fontFamily: "'Space Grotesk',sans-serif", fontSize: 18, fontWeight: 600 }}>{t(view)}</h1>
            <div style={{ marginInlineStart: "auto", display: "flex", alignItems: "center", gap: 8 }}>
              <span title={liveAt ? t("live") : t("dailyPrices")} style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "6px 11px", borderRadius: 999, background: C.emerald + "14", border: `1px solid ${C.emerald}30`, fontSize: 11.5, fontWeight: 600, color: C.emerald }}>{liveBusy ? <RefreshCw size={12} className="pulse" /> : <span className="pulse" style={{ width: 6, height: 6, borderRadius: 999, background: C.emerald }} />} {liveAt ? `${t("live")} · ${new Date(liveAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}` : t("dailyPrices")}</span>
              {view !== "settings" && <button onClick={runAnalyze} disabled={analyzing} title={t("analyze")} style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "7px 14px", borderRadius: 999, border: "none", background: C.emerald, color: "#04140d", fontWeight: 700, fontSize: 12, cursor: analyzing ? "default" : "pointer", opacity: analyzing ? 0.65 : 1 }}>{analyzing ? <><RefreshCw size={13} className="pulse" /> Analyzing…</> : <><Sparkles size={13} /> Analyze</>}</button>}
              {view !== "settings" && (isFree
                ? <button onClick={() => setPlansOpen(true)} style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "7px 13px", borderRadius: 999, border: `1px solid ${C.gold}55`, background: C.gold + "16", color: C.gold, fontWeight: 700, fontSize: 12, cursor: "pointer" }}><Sparkles size={13} /> Upgrade</button>
                : <span title="AI analyses left today" style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "6px 11px", borderRadius: 999, background: C.surfaceHi, border: `1px solid ${C.border}`, fontSize: 11.5, fontWeight: 700, color: C.mut }}><Sparkles size={12} color={C.emerald} />{Math.max(0, usage.perDay - usage.used)}/{usage.perDay} AI</span>)}
            </div>
          </header>

          <div style={{ padding: 20 }}>
            {view === "dashboard" && <Dashboard {...{ plan, totalWealth, freeFunds, totalProfit, weekLeft, monthLeft, pool: livePool, news, earnings, setView }} />}
            {view === "shortTerm" && <TermPage term="short" />}
            {view === "longTerm" && <TermPage term="long" />}
            {view === "watchlist" && (watchOrder.length === 0 ? <Panel><Empty title="Your watchlist is empty" sub="Tap the ★ on any asset to save it here." /></Panel> : <><FilterBar /><div className="grid">{applyFilters(watchOrder.map((x) => watch[x]).filter(Boolean).map(withLive)).map((a) => <AssetCard key={a.t} a={a} plan={plan} funds={freeFunds} watched toggle={toggle} onOpen={setOpen} onInvest={setInvestModal} />)}</div></>)}
            {view === "myInv" && <MyInv {...{ invs, invSearch, setInvSearch, delInv, sellInv, curOf, setOtherModal }} />}
            {view === "history" && <History {...{ history }} />}
            {view === "settings" && <SettingsView {...{ user, profile, funds, plan, theme, setTheme, lang, setLang, curCode, setCurCode, setPlanModal, tier, usage, plansCat: plans, onUpgrade: () => setPlansOpen(true), restart: () => { saveProfile({ onboarded: 0 }).catch(() => {}); setStage("onboarding"); }, logout: () => fbLogout() }} />}

            <div style={{ display: "flex", gap: 9, marginTop: 22, padding: "13px 16px", borderRadius: 12, background: C.surface, border: `1px solid ${C.border}`, fontSize: 12, color: C.mut, lineHeight: 1.5 }}><Info size={15} color={C.dim} style={{ flexShrink: 0, marginTop: 1 }} /><span>{t("disclaimer")}</span></div>
          </div>
        </main>


        <Drawer a={open ? withLive(open) : null} plan={plan} funds={freeFunds} theme={theme} onClose={() => setOpen(null)} watched={open ? isW(open.t) : false} toggle={toggle} onInvest={(a) => { setOpen(null); setInvestModal(a); }} />

        {investModal && <InvestModal a={investModal} freeFunds={freeFunds} onClose={() => setInvestModal(null)} onConfirm={doInvest} />}
        {otherModal && <OtherModal onClose={() => setOtherModal(false)} onConfirm={doInvest} />}
        {planModal && <PlanModal {...{ funds, profile, onClose: () => setPlanModal(false), onSave: (f, risk) => { setFunds(f); setProfile((p) => ({ ...p, risk, maxPct: RISK[risk].maxPct })); saveProfile({ funds: f, risk }).catch(() => {}); flash("✓"); setPlanModal(false); } }} />}
        {plansOpen && <PlansModal current={tier} plans={plans} onClose={() => setPlansOpen(false)} onChoose={choosePlan} />}

        {toast && <div style={{ position: "fixed", bottom: 24, insetInlineStart: "50%", transform: "translateX(-50%)", zIndex: 95, background: C.surfaceHi, border: `1px solid ${C.borderHi}`, borderRadius: 12, padding: "11px 18px", fontSize: 13.5, fontWeight: 500, color: C.text, display: "flex", alignItems: "center", gap: 9, boxShadow: "0 8px 30px rgba(0,0,0,.4)" }}><Check size={16} color={C.emerald} /> {toast}</div>}
      </div>
    </Root>
  );
}

/* ===== sub-views ===== */
function Dashboard({ plan, totalWealth, freeFunds, totalProfit, weekLeft, monthLeft, pool, news: realNews, earnings: realEarnings, setView }) {
  const day = DAY();
  // real Finnhub headlines when available; fall back to sample list until they load
  const news = (realNews && realNews.length)
    ? realNews.slice(0, 6)
    : rotate(NEWS_POOL, day).slice(0, 6).map((h) => ({ headline: h, dt: null, source: "" }));
  const earn = (realEarnings && realEarnings.length) ? realEarnings.slice(0, 6) : [];
  const cards = [
    [t("funds"), money(totalWealth), C.emerald, Wallet],
    [t("freeFunds"), money(freeFunds), C.blue, Wallet],
    [t("profit"), (totalProfit >= 0 ? "+" : "") + money(totalProfit), totalProfit >= 0 ? C.emerald : C.rose, TrendingUp],
    [t("shortBudget"), money(plan.shortPool), C.blue, Zap],
    [t("longBudget"), money(plan.longPool), C.gold, TrendingUp],
    ["Max / " + t("perStock"), money(plan.maxPos), C.text, Target],
  ];
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div className="stat6">{cards.map(([l, v, col, Ic]) => <Panel key={l} pad={16}><div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}><span style={{ fontSize: 12, color: C.mut }}>{l}</span><span style={{ width: 28, height: 28, borderRadius: 8, display: "grid", placeItems: "center", background: col + "16", color: col }}><Ic size={15} /></span></div><div style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: 21, fontWeight: 600, color: col }}>{v}</div></Panel>)}</div>

      {/* how many stocks to invest in */}
      <Panel pad={16}>
        <Section>{t("planStocks")}</Section>
        <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
          <div style={{ flex: 1, minWidth: 200, display: "flex", alignItems: "center", gap: 12, padding: 14, borderRadius: 13, background: C.blue + "12", border: `1px solid ${C.blue}2b` }}>
            <span style={{ width: 40, height: 40, borderRadius: 11, background: C.blue + "22", color: C.blue, display: "grid", placeItems: "center", fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, fontSize: 18 }}>{plan.picks.short}</span>
            <div><div style={{ fontWeight: 600, color: C.text }}>{plan.picks.short} {t("planShort")} {t("stocks").toLowerCase()}</div><div style={{ fontSize: 12, color: C.mut }}>≈ {money(plan.shortPer)} {t("perStock")} · {money(plan.shortPool)} {t("shortBudget").toLowerCase()}</div></div>
          </div>
          <div style={{ flex: 1, minWidth: 200, display: "flex", alignItems: "center", gap: 12, padding: 14, borderRadius: 13, background: C.gold + "12", border: `1px solid ${C.gold}2b` }}>
            <span style={{ width: 40, height: 40, borderRadius: 11, background: C.gold + "22", color: C.gold, display: "grid", placeItems: "center", fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, fontSize: 18 }}>{plan.picks.long}</span>
            <div><div style={{ fontWeight: 600, color: C.text }}>{plan.picks.long} {t("planLong")} {t("stocks").toLowerCase()}</div><div style={{ fontSize: 12, color: C.mut }}>≈ {money(plan.longPer)} {t("perStock")} · {money(plan.longPool)} {t("longBudget").toLowerCase()}</div></div>
          </div>
        </div>
      </Panel>

      <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}><BudgetLeftPill label={t("weekLeft")} left={weekLeft} total={plan.shortPool} col={C.blue} wide /><BudgetLeftPill label={t("monthLeft")} left={monthLeft} total={plan.longPool} col={C.gold} wide /></div>

      <div className="dashGrid">
        <Panel><Section right={<span style={{ fontSize: 11, color: C.dim }}>{t("updated")} {fmtDate(new Date())}</span>}>{t("news")}</Section>{news.map((h, i) => { const item = typeof h === "string" ? { headline: h } : h; const body = <><div style={{ fontSize: 13.5, color: C.text, lineHeight: 1.4 }}>{item.headline}</div><div style={{ fontSize: 11, color: C.dim, marginTop: 3 }}>{item.source ? item.source + " · " : ""}{item.dt ? fmtDate(new Date(item.dt)) : fmtDate(addDays(-(i % 3)))}</div></>; return item.url ? <a key={i} href={item.url} target="_blank" rel="noreferrer" style={{ display: "block", textDecoration: "none", padding: "10px 0", borderBottom: i < news.length - 1 ? `1px solid ${C.border}` : "none" }}>{body}</a> : <div key={i} style={{ padding: "10px 0", borderBottom: i < news.length - 1 ? `1px solid ${C.border}` : "none" }}>{body}</div>; })}</Panel>
        <Panel><Section>{t("earnings")}</Section>{earn.length === 0 ? <div style={{ padding: "16px 0", fontSize: 12.5, color: C.dim }}>No upcoming earnings in the next weeks.</div> : earn.map((e) => <div key={e.symbol} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: `1px solid ${C.border}` }}><span style={{ fontFamily: "'JetBrains Mono',monospace", fontWeight: 700, color: C.text }}>{e.symbol}</span><span style={{ fontSize: 12.5, color: C.mut }}><Calendar size={12} style={{ verticalAlign: "-2px", marginInlineEnd: 4 }} />{fmtDate(new Date(e.date + "T00:00:00"))}</span></div>)}</Panel>
      </div>
      {pool.length === 0 ? <Panel><div style={{ textAlign: "center", padding: 30, color: C.mut, fontSize: 13 }}><RefreshCw size={18} className="pulse" style={{ marginBottom: 10, opacity: .7 }} /><div>Loading picks…</div></div></Panel> : <Panel><Section right={<button onClick={() => setView("shortTerm")} style={{ background: "none", border: "none", color: C.emerald, fontSize: 12.5, fontWeight: 600, cursor: "pointer" }}>{t("bestPicks")} <ChevronRight size={13} style={{ verticalAlign: "-2px" }} /></button>}>{t("bestPicks")}</Section><div className="grid">{[...pool].sort((a, b) => b.confidence - a.confidence).slice(0, 6).map((a) => <MiniRow key={a.t} a={a} />)}</div></Panel>}
    </div>
  );
}
function MiniRow({ a }) { return <div style={{ display: "flex", alignItems: "center", gap: 10, padding: 12, borderRadius: 12, background: C.bg, border: `1px solid ${C.border}` }}><Ring passed={a.passed} total={a.total} status={a.status} size={38} stroke={4} /><div style={{ flex: 1, minWidth: 0 }}><div style={{ fontFamily: "'JetBrains Mono',monospace", fontWeight: 700, fontSize: 13 }}>{a.t}</div><div style={{ fontSize: 11, color: C.mut }}>{a.price != null ? money(a.price) : "—"}</div></div><Change v={a.chg} /></div>; }

function MyInv({ invs, invSearch, setInvSearch, delInv, sellInv, curOf, setOtherModal }) {
  const filtered = invs.filter((i) => !invSearch || i.t.toLowerCase().includes(invSearch.toLowerCase()) || (i.name || "").toLowerCase().includes(invSearch.toLowerCase()));
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
        <div style={{ position: "relative", flex: 1, minWidth: 180 }}><Search size={14} color={C.dim} style={{ position: "absolute", insetInlineStart: 12, top: "50%", transform: "translateY(-50%)" }} /><input value={invSearch} onChange={(e) => setInvSearch(e.target.value)} placeholder={t("search")} style={{ width: "100%", padding: "10px 12px 10px 34px", borderRadius: 11, border: `1px solid ${C.border}`, background: C.surface, color: C.text, fontSize: 13, outline: "none" }} /></div>
        <button onClick={() => setOtherModal(true)} style={{ padding: "10px 15px", borderRadius: 11, border: `1px solid ${C.border}`, background: C.surface, color: C.text, fontWeight: 600, fontSize: 13, cursor: "pointer", display: "inline-flex", gap: 7, alignItems: "center" }}><Globe size={15} /> {t("addOther")}</button>
      </div>
      {filtered.length === 0 ? <Panel><div style={{ textAlign: "center", padding: 40, color: C.mut }}>{t("myInv")} — 0</div></Panel> : filtered.map((i) => {
        const cur = curOf(i); const value = i.amount * (cur / i.entry); const pl = value - i.amount; const plPct = (cur / i.entry - 1) * 100;
        return <Panel key={i.id} pad={16}><div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
          <div style={{ minWidth: 90 }}><div style={{ display: "flex", gap: 5, alignItems: "center", fontFamily: "'JetBrains Mono',monospace", fontWeight: 700 }}>{i.cls === "crypto" && <Bitcoin size={12} color={C.gold} />}{i.t}{i.external && <span style={{ fontSize: 9, color: C.dim, border: `1px solid ${C.border}`, borderRadius: 5, padding: "1px 4px" }}>ext</span>}</div><div style={{ fontSize: 11, color: C.mut }}>{money(i.amount)}</div></div>
          <div style={{ fontSize: 11.5, color: C.mut, fontFamily: "'JetBrains Mono',monospace" }}>{t("entry")} {money(i.entry)} · SL {money(i.sl)} · T {money(i.target)}</div>
          <div style={{ marginInlineStart: "auto", textAlign: "end" }}><div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 15, fontWeight: 700, color: C.text }}>{money(value)}</div><div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 12, fontWeight: 700, color: pl >= 0 ? C.emerald : C.rose }}>{pl >= 0 ? "+" : ""}{money(pl)} ({plPct >= 0 ? "+" : ""}{plPct.toFixed(1)}%)</div></div>
          <button onClick={() => sellInv(i.id)} style={{ ...btnP, padding: "9px 15px", borderRadius: 11, fontSize: 13 }}>{t("sell")}</button>
          <button onClick={() => delInv(i.id)} title={t("del")} style={{ width: 34, height: 34, borderRadius: 9, border: `1px solid ${C.border}`, background: C.surface, color: C.rose, cursor: "pointer", display: "grid", placeItems: "center" }}><Trash2 size={15} /></button>
        </div></Panel>;
      })}
    </div>
  );
}
function History({ history }) {
  if (!history.length) return <Panel><div style={{ textAlign: "center", padding: 44, color: C.mut }}><Clock size={22} style={{ marginBottom: 10, opacity: .6 }} /><div>{t("history")} — 0</div></div></Panel>;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {history.map((i) => (
        <Panel key={i.id} pad={16}><div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
          <div style={{ minWidth: 90 }}><div style={{ display: "flex", gap: 5, alignItems: "center", fontFamily: "'JetBrains Mono',monospace", fontWeight: 700 }}>{i.cls === "crypto" && <Bitcoin size={12} color={C.gold} />}{i.t}</div><div style={{ fontSize: 11, color: C.mut }}>{fmtDate(new Date(i.date))}</div></div>
          <div style={{ fontSize: 11.5, color: C.mut, fontFamily: "'JetBrains Mono',monospace" }}>{t("entry")} {money(i.entry)} → {t("sold")} {money(i.sellPrice)}</div>
          <div style={{ marginInlineStart: "auto", textAlign: "end" }}><div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 14, fontWeight: 700, color: C.text }}>{money(i.value)}</div><div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 12.5, fontWeight: 700, color: i.pl >= 0 ? C.emerald : C.rose }}>{t("result")}: {i.pl >= 0 ? "+" : ""}{money(i.pl)}</div></div>
        </div></Panel>
      ))}
    </div>
  );
}

function SettingsView({ user, profile, funds, theme, setTheme, lang, setLang, curCode, setCurCode, setPlanModal, tier, usage, plansCat, onUpgrade, restart, logout }) {
  const Seg = ({ value, set, opts }) => <div style={{ display: "flex", gap: 4, background: C.bg, border: `1px solid ${C.border}`, borderRadius: 10, padding: 3 }}>{opts.map(([v, l, Ic]) => <button key={v} onClick={() => set(v)} style={{ padding: "6px 12px", borderRadius: 7, border: "none", cursor: "pointer", fontSize: 12.5, fontWeight: 600, display: "inline-flex", gap: 5, alignItems: "center", background: value === v ? C.surfaceHi : "transparent", color: value === v ? C.text : C.mut }}>{Ic && <Ic size={13} />}{l}</button>)}</div>;
  const tierLabel = tier === "free" || !tier ? "Free trial" : (plansCat && plansCat[tier] ? plansCat[tier].label : tier);
  const isFree = tier === "free" || !tier;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, maxWidth: 640 }}>
      <Panel>
        <Section right={<button onClick={onUpgrade} style={{ ...btnP, padding: "7px 14px", borderRadius: 10, fontSize: 12.5 }}><Sparkles size={13} /> {isFree ? "Upgrade" : "Change plan"}</button>}>Subscription</Section>
        <SRow label="Plan" value={<span style={{ display: "inline-flex", alignItems: "center", gap: 7 }}><span style={{ fontFamily: "'JetBrains Mono',monospace", fontWeight: 700, color: isFree ? C.gold : C.emerald }}>{tierLabel}</span></span>} />
        <SRow label="Analyses today" value={isFree ? "—" : `${usage.used} / ${usage.perDay} used`} last />
      </Panel>
      <Panel><Section>{t("account")}</Section><SRow label={t("name")} value={user} /><SRow label={t("risk")} value={t(RISK[profile.risk].label)} /><SRow label={t("funds")} value={money(funds)} action={<button onClick={() => setPlanModal(true)} style={editBtn}>{t("save")}</button>} last /></Panel>
      <Panel><Section>{t("settings")}</Section>
        <SRow label={t("theme")} value={<Seg value={theme} set={setTheme} opts={[["dark", t("dark"), Moon], ["light", t("light"), Sun]]} />} />
        <SRow label={t("currency")} value={<Seg value={curCode} set={setCurCode} opts={[["USD", "USD"], ["AED", "AED"]]} />} />
        <SRow label={t("language")} value={<Seg value={lang} set={setLang} opts={[["en", "EN"], ["ar", "ع"]]} />} last />
      </Panel>
      <div style={{ display: "flex", gap: 10 }}>
        <button onClick={restart} style={{ flex: 1, padding: "11px 16px", borderRadius: 11, border: `1px solid ${C.border}`, background: "transparent", color: C.mut, fontWeight: 600, fontSize: 13, cursor: "pointer" }}>{t("restart")}</button>
        <button onClick={logout} style={{ flex: 1, padding: "11px 16px", borderRadius: 11, border: `1px solid ${C.rose}44`, background: C.rose + "12", color: C.rose, fontWeight: 600, fontSize: 13, cursor: "pointer", display: "inline-flex", gap: 7, alignItems: "center", justifyContent: "center" }}><LogOut size={15} /> {t("logout")}</button>
      </div>
    </div>
  );
}
const editBtn = { background: "none", border: `1px solid ${C.border}`, color: C.emerald, borderRadius: 9, padding: "5px 12px", fontSize: 12.5, fontWeight: 600, cursor: "pointer" };
const SRow = ({ label, value, action, last }) => <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 0", borderBottom: last ? "none" : `1px solid ${C.border}`, gap: 12 }}><span style={{ fontSize: 13.5, color: C.mut }}>{label}</span><span style={{ display: "flex", alignItems: "center", gap: 10 }}>{typeof value === "string" ? <span style={{ fontFamily: "'JetBrains Mono',monospace", fontWeight: 600, color: C.text }}>{value}</span> : value}{action}</span></div>;

/* ===== small shared ===== */
function Chips({ value, set, opts }) { return <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>{opts.map(([v, l]) => <button key={v} onClick={() => set(v)} style={{ padding: "6px 12px", borderRadius: 999, cursor: "pointer", fontSize: 12.5, fontWeight: 600, border: `1px solid ${value === v ? C.emerald : C.border}`, background: value === v ? C.emerald + "18" : "transparent", color: value === v ? C.emerald : C.mut }}>{l}</button>)}</div>; }
function BudgetLeftPill({ label, left, total, col, wide }) { const pct = total ? Math.max(0, Math.min(100, (left / total) * 100)) : 0; return <div style={{ flex: wide ? 1 : "none", minWidth: wide ? 220 : 0, padding: "12px 16px", borderRadius: 13, background: C.surface, border: `1px solid ${C.border}` }}><div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}><span style={{ fontSize: 12.5, color: C.mut }}>{label}</span><span style={{ fontFamily: "'JetBrains Mono',monospace", fontWeight: 700, color: col, fontSize: 14 }}>{money(left)} <span style={{ color: C.dim, fontWeight: 400 }}>/ {money(total)}</span></span></div><div style={{ height: 6, background: C.border, borderRadius: 999, overflow: "hidden" }}><div style={{ width: pct + "%", height: "100%", background: col, borderRadius: 999, transition: "width .5s" }} /></div></div>; }
function FundRow({ label, value, col, onEdit }) { return <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "5px 8px" }}><span style={{ fontSize: 11.5, color: C.dim }}>{label}</span><span style={{ display: "flex", alignItems: "center", gap: 6 }}><span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 14, fontWeight: 600, color: col }}>{value}</span>{onEdit && <button onClick={onEdit} style={{ background: "none", border: "none", cursor: "pointer", color: C.mut }}><Pencil size={12} /></button>}</span></div>; }
function Empty({ title, sub }) { return <div style={{ textAlign: "center", padding: "44px 20px" }}><div style={{ width: 48, height: 48, borderRadius: 14, background: C.surfaceHi, border: `1px solid ${C.border}`, display: "grid", placeItems: "center", margin: "0 auto 16px", color: C.dim }}><Search size={22} /></div><div style={{ fontWeight: 600, color: C.text, marginBottom: 6 }}>{title}</div>{sub && <div style={{ fontSize: 13, color: C.mut, maxWidth: 340, margin: "0 auto" }}>{sub}</div>}</div>; }

/* ===== investment modals ===== */
function InvestModal({ a, freeFunds, onClose, onConfirm }) {
  const px = a.price != null ? a.price : 0;
  const dflt = (v) => (v < 5 ? +v.toFixed(4) : +v.toFixed(2));
  const [amount, setAmount] = useState(""); const [sl, setSl] = useState(String(a.sl != null ? a.sl : dflt(px * 0.95))); const [tg, setTg] = useState(String(a.targets ? a.targets[0] : dflt(px * 1.1)));
  const amt = parseFloat(amount) || 0; const ok = amt > 0 && amt <= freeFunds;
  return <Modal onClose={onClose}><div style={{ display: "flex", justifyContent: "space-between", marginBottom: 14 }}><span style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 600, fontSize: 17 }}>{t("investIn")} {a.t}</span><button onClick={onClose} style={{ background: "none", border: "none", color: C.mut, cursor: "pointer" }}><X size={18} /></button></div>
    <label style={lbl}>{t("howMuch")} · {t("freeFunds")} {money(freeFunds)}</label><input autoFocus type="number" value={amount} onChange={(e) => setAmount(e.target.value)} style={{ ...inputS, marginBottom: 12 }} />
    <div style={{ display: "flex", gap: 12 }}><div style={{ flex: 1 }}><label style={{ ...lbl, color: C.rose }}>{t("stopLoss")}</label><input value={sl} onChange={(e) => setSl(e.target.value)} style={inputS} /></div><div style={{ flex: 1 }}><label style={{ ...lbl, color: C.emerald }}>{t("target")}</label><input value={tg} onChange={(e) => setTg(e.target.value)} style={inputS} /></div></div>
    <button disabled={!ok} onClick={() => onConfirm(a, amt, parseFloat(sl) || a.sl, parseFloat(tg) || a.price)} style={{ ...btnP, width: "100%", padding: 13, borderRadius: 12, fontSize: 15, marginTop: 16, opacity: ok ? 1 : 0.4 }}>{t("invest")}</button>
  </Modal>;
}
function OtherModal({ onClose, onConfirm }) {
  const [query, setQuery] = useState(""); const [sel, setSel] = useState(null);
  const [f, setF] = useState({ amount: "", sl: "", target: "" });
  const results = query.trim().length ? TICKERS.filter((x) => x.t.toLowerCase().includes(query.toLowerCase()) || x.name.toLowerCase().includes(query.toLowerCase())).slice(0, 8) : [];
  const price = sel ? priceOn(sel.price, sel.t, DAY()) : 0;
  const amt = parseFloat(f.amount) || 0; const ok = sel && amt > 0;
  const choose = (x) => { const p = priceOn(x.price, x.t, DAY()); setSel(x); setF({ amount: "", sl: String(+(p * 0.95).toFixed(p < 5 ? 4 : 2)), target: String(+(p * 1.1).toFixed(p < 5 ? 4 : 2)) }); };
  return <Modal onClose={onClose}>
    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 14 }}><span style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 600, fontSize: 17 }}>{t("addExternal")}</span><button onClick={onClose} style={{ background: "none", border: "none", color: C.mut, cursor: "pointer" }}><X size={18} /></button></div>
    {!sel ? <>
      <label style={lbl}>{t("symbol")}</label>
      <div style={{ position: "relative" }}><Search size={15} color={C.dim} style={{ position: "absolute", insetInlineStart: 13, top: 13 }} /><input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("searchStock")} style={{ ...inputS, paddingInlineStart: 38, fontFamily: "'Inter',sans-serif" }} /></div>
      <div style={{ marginTop: 10, maxHeight: 260, overflowY: "auto", display: "flex", flexDirection: "column", gap: 6 }}>
        {results.map((x) => <button key={x.t} onClick={() => choose(x)} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 11, border: `1px solid ${C.border}`, background: C.surface, cursor: "pointer", textAlign: "start" }}>
          <span style={{ width: 30, height: 30, borderRadius: 8, background: C.surfaceHi, display: "grid", placeItems: "center", fontFamily: "'JetBrains Mono',monospace", fontWeight: 700, fontSize: 11, color: C.text }}>{x.cls === "crypto" ? "₿" : x.t.slice(0, 2)}</span>
          <div style={{ flex: 1 }}><div style={{ fontFamily: "'JetBrains Mono',monospace", fontWeight: 700, fontSize: 13, color: C.text }}>{x.t}</div><div style={{ fontSize: 11.5, color: C.mut }}>{x.name}</div></div>
          <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 12.5, color: C.mut }}>{money(priceOn(x.price, x.t, DAY()))}</span>
        </button>)}
        {query.trim().length > 0 && results.length === 0 && <div style={{ textAlign: "center", padding: 16, color: C.dim, fontSize: 13 }}>{t("noResults")}</div>}
      </div>
    </> : <>
      <div style={{ display: "flex", alignItems: "center", gap: 11, padding: 12, borderRadius: 12, background: C.surface, border: `1px solid ${C.border}`, marginBottom: 14 }}>
        <span style={{ width: 34, height: 34, borderRadius: 9, background: C.surfaceHi, display: "grid", placeItems: "center", fontFamily: "'JetBrains Mono',monospace", fontWeight: 700, fontSize: 12, color: C.text }}>{sel.cls === "crypto" ? "₿" : sel.t.slice(0, 2)}</span>
        <div style={{ flex: 1 }}><div style={{ fontFamily: "'JetBrains Mono',monospace", fontWeight: 700, color: C.text }}>{sel.t}</div><div style={{ fontSize: 11.5, color: C.mut }}>{sel.name} · {money(price)}</div></div>
        <button onClick={() => setSel(null)} style={{ background: "none", border: "none", color: C.emerald, cursor: "pointer", fontSize: 12.5, fontWeight: 600 }}>{t("search")}</button>
      </div>
      <label style={lbl}>{t("amountInv")} · {t("entry")} {money(price)}</label><input autoFocus type="number" value={f.amount} onChange={(e) => setF({ ...f, amount: e.target.value })} style={{ ...inputS, marginBottom: 12 }} />
      <div style={{ display: "flex", gap: 12 }}><div style={{ flex: 1 }}><label style={{ ...lbl, color: C.rose }}>{t("stopLoss")}</label><input type="number" value={f.sl} onChange={(e) => setF({ ...f, sl: e.target.value })} style={inputS} /></div><div style={{ flex: 1 }}><label style={{ ...lbl, color: C.emerald }}>{t("target")}</label><input type="number" value={f.target} onChange={(e) => setF({ ...f, target: e.target.value })} style={inputS} /></div></div>
      <button disabled={!ok} onClick={() => onConfirm({ t: sel.t, name: sel.name, cls: sel.cls, term: "short", entry: price, price, base: sel.price, external: true }, amt, parseFloat(f.sl) || price * 0.95, parseFloat(f.target) || price * 1.1)} style={{ ...btnP, width: "100%", padding: 13, borderRadius: 12, fontSize: 15, marginTop: 16, opacity: ok ? 1 : 0.4 }}>{t("save")}</button>
    </>}
  </Modal>;
}
function PlanModal({ funds, profile, onClose, onSave }) {
  const [b, setB] = useState(String(funds)); const [risk, setRisk] = useState(profile.risk);
  return <Modal onClose={onClose}><div style={{ display: "flex", justifyContent: "space-between", marginBottom: 14 }}><span style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 600, fontSize: 17 }}>{t("funds")}</span><button onClick={onClose} style={{ background: "none", border: "none", color: C.mut, cursor: "pointer" }}><X size={18} /></button></div>
    <label style={lbl}>{t("totalBudget")}</label><input autoFocus type="number" value={b} onChange={(e) => setB(e.target.value)} style={{ ...inputS, marginBottom: 14 }} />
    <label style={lbl}>{t("risk")}</label>
    <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 4 }}>{Object.entries(RISK).map(([k, r]) => <button key={k} onClick={() => setRisk(k)} style={{ textAlign: "start", padding: "11px 14px", borderRadius: 11, cursor: "pointer", background: risk === k ? C.emerald + "14" : C.surface, border: `1px solid ${risk === k ? C.emerald : C.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}><span style={{ fontWeight: 600, color: C.text, fontSize: 14 }}>{t(r.label)}</span><span style={{ fontSize: 11, color: C.dim, fontFamily: "'JetBrains Mono',monospace" }}>{r.picks.short}/{r.picks.long} · {Math.round(r.shortShare * 100)}% short{risk === k ? " ✓" : ""}</span></button>)}</div>
    <button onClick={() => onSave(parseFloat(b) || funds, risk)} style={{ ...btnP, width: "100%", padding: 13, borderRadius: 12, fontSize: 15, marginTop: 14 }}>{t("save")}</button>
  </Modal>;
}
function ReviewModal({ onClose, onSubmit }) {
  const [pl, setPl] = useState(""); const [stars, setStars] = useState(0);
  return <Modal onClose={onClose}><div style={{ display: "flex", justifyContent: "space-between", marginBottom: 14 }}><span style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 600, fontSize: 17 }}>{t("weeklyReview")}</span><button onClick={onClose} style={{ background: "none", border: "none", color: C.mut, cursor: "pointer" }}><X size={18} /></button></div>
    <label style={lbl}>{t("howProfit")} (+/−)</label><input autoFocus type="number" value={pl} onChange={(e) => setPl(e.target.value)} placeholder="320 or -80" style={{ ...inputS, marginBottom: 14 }} />
    <label style={lbl}>Rate this week's analysis</label>
    <div style={{ display: "flex", gap: 6, marginBottom: 16 }}>{[1, 2, 3, 4, 5].map((n) => <button key={n} onClick={() => setStars(n)} style={{ background: "none", border: "none", cursor: "pointer", padding: 2 }}><StarIcon size={26} fill={n <= stars ? C.gold : "none"} color={n <= stars ? C.gold : C.dim} /></button>)}</div>
    <button onClick={() => onSubmit(parseFloat(pl) || 0)} style={{ ...btnP, width: "100%", padding: 13, borderRadius: 12, fontSize: 15 }}>{t("submit")}</button>
  </Modal>;
}

/* ===== subscription plans ===== */
function PlansModal({ current, plans, onClose, onChoose }) {
  const CAT = plans || { plan1: { label: "Starter", price: 49.99, perDay: 1 }, plan2: { label: "Pro", price: 69.99, perDay: 3 }, plan3: { label: "Elite", price: 99.99, perDay: 5 } };
  const rows = [["plan1", CAT.plan1], ["plan2", CAT.plan2], ["plan3", CAT.plan3]].filter(([, p]) => p);
  const [busy, setBusy] = useState("");
  return (
    <Modal onClose={onClose}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
        <span style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, fontSize: 18 }}>Choose your plan</span>
        <button onClick={onClose} style={{ background: "none", border: "none", color: C.mut, cursor: "pointer" }}><X size={18} /></button>
      </div>
      <div style={{ fontSize: 12.5, color: C.mut, marginBottom: 16 }}>More analyses per day on higher tiers.</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {rows.map(([k, p]) => {
          const active = current === k;
          return (
            <div key={k} style={{ display: "flex", alignItems: "center", gap: 14, padding: 16, borderRadius: 14, background: active ? C.emerald + "12" : C.surface, border: `1px solid ${active ? C.emerald : C.border}` }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, color: C.text, fontSize: 15 }}>{p.label}</div>
                <div style={{ fontSize: 12, color: C.mut }}>{p.perDay} {p.perDay === 1 ? "analysis" : "analyses"} / day</div>
              </div>
              <div style={{ textAlign: "end" }}>
                <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, fontSize: 18, color: C.text }}>${p.price}</div>
                <div style={{ fontSize: 10.5, color: C.dim }}>per month</div>
              </div>
              <button disabled={active || !!busy} onClick={async () => { setBusy(k); try { await onChoose(k); } finally { setBusy(""); } }} style={{ ...btnP, padding: "10px 16px", borderRadius: 11, fontSize: 13, minWidth: 96, opacity: active ? 0.5 : 1, cursor: active ? "default" : "pointer" }}>
                {active ? "Current" : busy === k ? "…" : "Subscribe"}
              </button>
            </div>
          );
        })}
      </div>
      <p style={{ fontSize: 11, color: C.dim, textAlign: "center", marginTop: 16, lineHeight: 1.5 }}>Secure checkout via Stripe. You can cancel anytime.</p>
    </Modal>
  );
}

/* ===== theme + font root ===== */
function Root({ theme, lang, children }) {
  return (
    <div data-theme={theme} dir={lang === "ar" ? "rtl" : "ltr"}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&family=JetBrains+Mono:wght@600;700&display=swap');
        [data-theme="dark"]{--bg:#0A0E14;--bg2:#0C111A;--surface:#111823;--surfaceHi:#161F2B;--border:#1E2837;--borderHi:#2A3646;--text:#E9EDF3;--mut:#8B98AA;--dim:#5B6879;--headerBg:rgba(10,14,20,.85);--emerald:#2DD4A7}
        [data-theme="light"]{--bg:#F3F5FA;--bg2:#FFFFFF;--surface:#FFFFFF;--surfaceHi:#EEF2F8;--border:#E2E7EF;--borderHi:#CFD7E3;--text:#0F1826;--mut:#59667A;--dim:#93A0B2;--headerBg:rgba(243,245,250,.85);--emerald:#159C79}
        *{box-sizing:border-box}
        html,body{margin:0;padding:0;background:#0A0E14}
        html,body,#root{min-height:100%}
        ::-webkit-scrollbar{width:9px;height:9px}::-webkit-scrollbar-thumb{background:var(--border);border-radius:9px}::-webkit-scrollbar-track{background:transparent}
        .drawer{animation:sl .28s cubic-bezier(.4,0,.2,1)}@keyframes sl{from{transform:translateX(30px);opacity:.4}to{transform:translateX(0);opacity:1}}
        .navbtn:hover{background:var(--surfaceHi)!important;color:var(--text)!important}
        .pulse{animation:pl 1.6s ease-in-out infinite}@keyframes pl{0%,100%{opacity:1}50%{opacity:.3}}
        .grid{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}
        .stat6{display:grid;grid-template-columns:repeat(6,1fr);gap:12px}
        .dashGrid{display:grid;grid-template-columns:1fr 1fr;gap:14px}
        .sidebar{width:230px}.overlay{display:none}
        @media(max-width:1100px){.stat6{grid-template-columns:repeat(3,1fr)}}
        @media(max-width:1000px){.grid{grid-template-columns:repeat(2,1fr)}.dashGrid{grid-template-columns:1fr}}
        @media(max-width:720px){.sidebar{position:fixed;inset-inline-start:0;top:0;bottom:0;z-index:50;transform:translateX(-100%);transition:transform .25s}.sidebar.on{transform:translateX(0)}.overlay.on{display:block;position:fixed;inset:0;background:rgba(4,7,11,.6);z-index:45}.grid{grid-template-columns:1fr}.stat6{grid-template-columns:repeat(2,1fr)}.hamburger{display:grid!important}}
        :focus-visible{outline:2px solid #2DD4A7;outline-offset:2px}
        input::placeholder{color:var(--dim)}
        .lp-wrap{max-width:1120px;margin:0 auto;padding:0 22px;width:100%}
        .lp-hero{display:grid;grid-template-columns:1.05fr .95fr;gap:44px;align-items:center}
        .lp-features{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
        .lp-steps{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
        .lp-pricing{display:grid;grid-template-columns:repeat(3,1fr);gap:18px;align-items:stretch}
        .lp-fade{animation:lpf .7s ease both}@keyframes lpf{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
        .lp-float{animation:lpfl 5s ease-in-out infinite}@keyframes lpfl{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}
        @media(max-width:900px){.lp-hero{grid-template-columns:1fr;gap:30px}.lp-herovis{display:none}.lp-features{grid-template-columns:1fr 1fr}.lp-pricing{grid-template-columns:1fr}.lp-steps{grid-template-columns:1fr}}
        @media(max-width:560px){.lp-features{grid-template-columns:1fr}}
      `}</style>
      <ErrorBoundary>{children}</ErrorBoundary>
    </div>
  );
}
