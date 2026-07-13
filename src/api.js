import { auth } from "./firebase";

async function idToken() {
  const u = auth.currentUser;
  return u ? await u.getIdToken() : null;
}

async function call(path, method = "GET", body) {
  const tok = await idToken();
  const res = await fetch(`/api/${path}`, {
    method,
    headers: { "Content-Type": "application/json", ...(tok ? { "X-Id-Token": tok } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const msg = await res.json().catch(() => ({}));
    throw new Error(msg.error || `HTTP ${res.status}`);
  }
  return res.json();
}

export const getState   = () => call("state.php");
export const saveProfile = (p) => call("profile.php", "POST", p);
export const apiInvest  = (data) => call("invest.php", "POST", data);
export const apiSell    = (id, sellPrice) => call("sell.php", "POST", { id, sellPrice });
export const apiDelete  = (id) => call("delete_investment.php", "POST", { id });
export const apiWatch   = (action, symbol, snapshot) => call("watch.php", "POST", { action, symbol, snapshot });
export const apiAnalyze = () => call("analyze.php", "POST", {});
export const createCheckout = (plan) => call("create_checkout.php", "POST", { plan });
export const verifyCheckout = (session_id) => call("verify_checkout.php", "POST", { session_id });
export const getCompliance = () => call("compliance.php");
export const apiAiAnalyze = (symbol, name, cls) => call("ai_analyze.php", "POST", { symbol, name, cls });
export const getEarnings = () => call("earnings.php");
export const getAiPicks = () => call("ai_picks.php");
export const getCatalog = () => call("catalog.php");
