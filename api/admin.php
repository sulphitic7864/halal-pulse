<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>HalalPulse · Admin</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&family=JetBrains+Mono:wght@500;600&display=swap" rel="stylesheet">
<style>
  :root{
    --bg:#070A0F; --bg-grad:#0A0F16;
    --panel:#0E141D; --panel-2:#121A25; --panel-3:#17212E;
    --line:#1B2431; --line-2:#273543;
    --text:#ECF1F7; --muted:#8E9CAD; --dim:#586675; --faint:#3C4756;
    --em:#2DD4A7; --em-2:#25B892; --em-dk:#0E3A2E;
    --gold:#D2B36A; --rose:#F0736F; --amber:#F5B84D; --blue:#5E8DF0; --violet:#9C7BF0;
    --r:14px; --r-sm:10px; --r-lg:18px;
    --sb:236px;
    --shadow:0 1px 0 rgba(255,255,255,.02) inset, 0 8px 30px -12px rgba(0,0,0,.7);
    --glow:0 0 0 1px rgba(45,212,167,.14), 0 8px 30px -10px rgba(45,212,167,.18);
  }
  *{box-sizing:border-box}
  html,body{height:100%}
  body{
    margin:0; color:var(--text);
    font-family:'Inter',system-ui,Segoe UI,sans-serif; font-size:14px; line-height:1.45;
    background:
      radial-gradient(1100px 600px at 78% -8%, rgba(45,212,167,.07), transparent 60%),
      radial-gradient(900px 500px at 0% 100%, rgba(94,141,240,.05), transparent 55%),
      var(--bg);
    -webkit-font-smoothing:antialiased;
  }
  h1,h2,h3{font-family:'Space Grotesk',sans-serif;margin:0;font-weight:600;letter-spacing:-.01em}
  .mono{font-family:'JetBrains Mono',ui-monospace,monospace}
  .muted{color:var(--muted)} .dim{color:var(--dim)} .em{color:var(--em)} .rose{color:var(--rose)} .amber{color:var(--amber)} .gold{color:var(--gold)}
  svg{display:block}
  ::-webkit-scrollbar{width:10px;height:10px}
  ::-webkit-scrollbar-thumb{background:var(--line-2);border-radius:20px;border:3px solid transparent;background-clip:padding-box}
  ::-webkit-scrollbar-thumb:hover{background:#33465a;background-clip:padding-box}

  /* buttons */
  .btn{--btc:var(--text); display:inline-flex;align-items:center;gap:7px;justify-content:center;
    border:1px solid var(--line-2); background:var(--panel-3); color:var(--btc);
    font-weight:600;font-size:13px;border-radius:var(--r-sm);padding:9px 15px;cursor:pointer;
    transition:.14s ease; white-space:nowrap; font-family:inherit}
  .btn:hover{border-color:#33475a;background:#1a2634;transform:translateY(-1px)}
  .btn:active{transform:translateY(0)}
  .btn svg{width:15px;height:15px}
  .btn.sm{padding:6px 11px;font-size:12px;border-radius:9px}
  .btn.primary{background:linear-gradient(135deg,var(--em),var(--em-2));border-color:transparent;color:#04160F;box-shadow:0 6px 18px -8px rgba(45,212,167,.6)}
  .btn.primary:hover{filter:brightness(1.06);background:linear-gradient(135deg,var(--em),var(--em-2))}
  .btn.danger{color:var(--rose);border-color:rgba(240,115,111,.35);background:rgba(240,115,111,.08)}
  .btn.danger:hover{background:rgba(240,115,111,.16);border-color:var(--rose)}
  .btn.warn{color:var(--amber);border-color:rgba(245,184,77,.32);background:rgba(245,184,77,.07)}
  .btn.warn:hover{background:rgba(245,184,77,.15);border-color:var(--amber)}

  /* inputs */
  input,select,textarea{width:100%;background:var(--bg-grad);border:1px solid var(--line-2);color:var(--text);
    border-radius:var(--r-sm);padding:10px 12px;font-size:13px;outline:none;font-family:inherit;transition:.14s}
  input:focus,select:focus,textarea:focus{border-color:var(--em);box-shadow:0 0 0 3px rgba(45,212,167,.13)}
  textarea{resize:vertical}
  label.lbl{font-size:11px;color:var(--dim);text-transform:uppercase;letter-spacing:.05em;font-weight:600}

  /* badges */
  .badge{display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border-radius:999px;font-size:11px;font-weight:700;letter-spacing:.01em;border:1px solid transparent}
  .badge::before{content:"";width:5px;height:5px;border-radius:999px;background:currentColor}
  .b-em{color:var(--em);background:rgba(45,212,167,.11);border-color:rgba(45,212,167,.22)}
  .b-neutral{color:var(--muted);background:rgba(142,156,173,.1);border-color:rgba(142,156,173,.16)}
  .b-warn{color:var(--amber);background:rgba(245,184,77,.11);border-color:rgba(245,184,77,.22)}
  .b-rose{color:var(--rose);background:rgba(240,115,111,.11);border-color:rgba(240,115,111,.22)}
  .badge.flat::before{display:none}

  /* ===== login ===== */
  #login{min-height:100vh;display:grid;place-items:center;padding:20px}
  .login-card{width:370px;max-width:94vw;background:linear-gradient(180deg,var(--panel-2),var(--panel));
    border:1px solid var(--line-2);border-radius:var(--r-lg);padding:30px 28px;box-shadow:var(--shadow)}
  .login-brand{display:flex;flex-direction:column;align-items:center;gap:12px;margin-bottom:22px;text-align:center}
  .login-brand .mark{width:52px;height:52px}
  .login-card h2{font-size:19px}
  .login-card .sub{color:var(--dim);font-size:12.5px;margin-top:-4px}

  /* ===== shell ===== */
  .shell{display:flex;min-height:100vh}
  .sidebar{width:var(--sb);flex-shrink:0;position:sticky;top:0;height:100vh;
    background:linear-gradient(180deg,var(--panel),rgba(9,13,19,.6));
    border-right:1px solid var(--line);display:flex;flex-direction:column;padding:20px 14px;z-index:20}
  .brand{display:flex;align-items:center;gap:11px;padding:4px 8px 20px}
  .brand .mark{width:34px;height:34px;flex-shrink:0}
  .brand b{font-family:'Space Grotesk';font-size:16px;letter-spacing:-.01em}
  .brand .tag{font-size:10.5px;color:var(--dim);margin-top:1px}
  .nav{display:flex;flex-direction:column;gap:3px;flex:1}
  .nav-i{display:flex;align-items:center;gap:11px;padding:10px 12px;border-radius:11px;color:var(--muted);
    cursor:pointer;font-weight:600;font-size:13.5px;transition:.14s;border:1px solid transparent;position:relative}
  .nav-i svg{width:18px;height:18px;flex-shrink:0;color:var(--dim);transition:.14s}
  .nav-i:hover{background:var(--panel-2);color:var(--text)}
  .nav-i:hover svg{color:var(--muted)}
  .nav-i.on{background:linear-gradient(90deg,rgba(45,212,167,.14),rgba(45,212,167,.03));color:var(--text);border-color:rgba(45,212,167,.2)}
  .nav-i.on svg{color:var(--em)}
  .nav-i.on::before{content:"";position:absolute;left:-14px;top:50%;transform:translateY(-50%);width:3px;height:20px;background:var(--em);border-radius:0 3px 3px 0}
  .nav-foot{padding-top:14px;border-top:1px solid var(--line);display:flex;flex-direction:column;gap:8px}
  .whoami{display:flex;align-items:center;gap:9px;padding:8px 10px;font-size:12px;color:var(--dim)}
  .whoami .dot{width:7px;height:7px;border-radius:999px;background:var(--em);box-shadow:0 0 8px var(--em)}

  .content{flex:1;min-width:0;display:flex;flex-direction:column}
  .topbar{position:sticky;top:0;z-index:15;display:flex;align-items:center;gap:14px;
    padding:16px 26px;border-bottom:1px solid var(--line);
    background:rgba(8,11,16,.72);backdrop-filter:blur(12px)}
  .topbar h1{font-size:19px}
  .topbar .crumb{font-size:12px;color:var(--dim)}
  .topbar .spacer{margin-left:auto}
  .hamb{display:none;width:38px;height:38px;border-radius:10px;align-items:center;justify-content:center;
    border:1px solid var(--line-2);background:var(--panel-2);color:var(--text);cursor:pointer}
  .page{padding:24px 26px 60px;max-width:1200px;width:100%}

  /* metrics */
  .metrics{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}
  .metric{background:linear-gradient(180deg,var(--panel-2),var(--panel));border:1px solid var(--line);
    border-radius:var(--r);padding:16px 17px;position:relative;overflow:hidden;transition:.16s}
  .metric:hover{border-color:var(--line-2);transform:translateY(-2px)}
  .metric .ic{width:36px;height:36px;border-radius:11px;display:grid;place-items:center;margin-bottom:13px}
  .metric .ic svg{width:18px;height:18px}
  .ic-em{background:rgba(45,212,167,.12);color:var(--em)} .ic-gold{background:rgba(210,179,106,.12);color:var(--gold)}
  .ic-blue{background:rgba(94,141,240,.12);color:var(--blue)} .ic-amber{background:rgba(245,184,77,.12);color:var(--amber)}
  .ic-rose{background:rgba(240,115,111,.12);color:var(--rose)} .ic-violet{background:rgba(156,123,240,.12);color:var(--violet)}
  .metric .v{font-family:'Space Grotesk';font-size:25px;font-weight:600;letter-spacing:-.02em;line-height:1}
  .metric .l{font-size:12px;color:var(--muted);margin-top:6px}

  /* panel */
  .panel{background:linear-gradient(180deg,var(--panel-2),var(--panel));border:1px solid var(--line);
    border-radius:var(--r);margin-top:16px;overflow:hidden}
  .panel-h{display:flex;align-items:center;gap:12px;padding:16px 18px;border-bottom:1px solid var(--line)}
  .panel-h h3{font-size:14.5px}
  .panel-h .sub{font-size:12px;color:var(--dim)}
  .panel-h .actions{margin-left:auto;display:flex;gap:8px;align-items:center}
  .panel-b{padding:16px 18px}
  .panel-b.flush{padding:0}

  /* table */
  .tbl-wrap{overflow-x:auto}
  table.tbl{width:100%;border-collapse:collapse;font-size:13px}
  .tbl th{text-align:left;padding:11px 16px;color:var(--dim);font-weight:600;font-size:10.5px;
    text-transform:uppercase;letter-spacing:.05em;border-bottom:1px solid var(--line);background:var(--panel);position:sticky;top:0}
  .tbl td{padding:12px 16px;border-bottom:1px solid var(--line);white-space:nowrap;vertical-align:middle}
  .tbl tbody tr{transition:.12s}
  .tbl tbody tr:hover{background:rgba(255,255,255,.018)}
  .tbl tbody tr:last-child td{border-bottom:none}
  .cell-sub{font-size:11.5px;color:var(--dim);margin-top:2px}
  .empty{padding:34px 16px;text-align:center;color:var(--dim);font-size:13px}
  .row-actions{display:flex;gap:7px}

  /* chart */
  .bars{display:flex;align-items:flex-end;gap:6px;height:150px;padding:14px 4px 0}
  .bars .col{flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:6px;height:100%;position:relative}
  .bars .bar{width:70%;max-width:26px;background:linear-gradient(180deg,var(--em),var(--em-dk));border-radius:5px 5px 0 0;min-height:3px;transition:.2s}
  .bars .col:hover .bar{filter:brightness(1.25)}
  .bars .n{font-size:10px;color:var(--muted);font-weight:600}
  .bars .bl{font-size:9.5px;color:var(--faint);white-space:nowrap}

  /* modal */
  #modal-root:empty{display:none}
  .modal-bg{position:fixed;inset:0;background:rgba(4,7,11,.7);backdrop-filter:blur(3px);display:grid;place-items:center;z-index:60;padding:20px;animation:fade .15s ease}
  @keyframes fade{from{opacity:0}to{opacity:1}}
  .modal{background:linear-gradient(180deg,var(--panel-2),var(--panel));border:1px solid var(--line-2);
    border-radius:var(--r-lg);width:min(580px,96vw);max-height:90vh;overflow:auto;box-shadow:0 30px 80px -20px rgba(0,0,0,.8)}
  .modal-h{display:flex;align-items:center;gap:12px;padding:18px 20px;border-bottom:1px solid var(--line);position:sticky;top:0;background:var(--panel-2);z-index:2}
  .modal-h h3{font-size:16px}
  .modal-h .x{margin-left:auto}
  .modal-b{padding:20px}
  .kv{display:grid;grid-template-columns:130px 1fr;gap:9px 14px;font-size:13px}
  .kv .k{color:var(--dim)}
  .field{display:flex;flex-direction:column;gap:6px;margin-bottom:13px}
  .grid2{display:grid;grid-template-columns:1fr 1fr;gap:12px}
  .grid3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px}
  .divider{height:1px;background:var(--line);margin:16px 0}
  .chips{display:flex;flex-wrap:wrap;gap:7px}

  .toast{position:fixed;bottom:24px;left:50%;transform:translateX(-50%);background:var(--panel-3);
    border:1px solid var(--line-2);border-radius:12px;padding:11px 18px;font-size:13px;font-weight:500;z-index:99;
    box-shadow:0 12px 40px -12px rgba(0,0,0,.7);display:flex;align-items:center;gap:9px}
  .toast::before{content:"";width:7px;height:7px;border-radius:999px;background:var(--em);box-shadow:0 0 8px var(--em)}

  /* user detail screen */
  .uhead{display:flex;align-items:center;gap:16px;margin-bottom:18px;flex-wrap:wrap}
  .avatar{width:54px;height:54px;border-radius:15px;display:grid;place-items:center;font-family:'Space Grotesk';font-size:21px;font-weight:700;color:#04160F;background:linear-gradient(135deg,var(--em),var(--em-2));flex-shrink:0}
  .uhead .uname{font-family:'Space Grotesk';font-size:19px;font-weight:600}
  .uhead .umeta{font-size:12.5px;color:var(--dim);margin-top:2px}
  .uhead .uspacer{margin-left:auto;display:flex;gap:8px;flex-wrap:wrap}
  .cols{display:grid;grid-template-columns:1fr 1fr;gap:16px;align-items:start}
  .cols .panel{margin-top:0}
  .danger-panel{border-color:rgba(240,115,111,.3)!important}
  .danger-panel .panel-h{border-color:rgba(240,115,111,.18)}
  .wl-chip{display:inline-flex;padding:5px 11px;border:1px solid var(--line-2);border-radius:8px;font-size:12px;font-family:'JetBrains Mono';font-weight:600}
  .use-bar{height:8px;border-radius:99px;background:var(--line-2);overflow:hidden;margin-top:8px}
  .use-bar span{display:block;height:100%;background:linear-gradient(90deg,var(--em),var(--em-2))}
  .hide{display:none!important}
  @media(max-width:900px){
    .cols{grid-template-columns:1fr}
    .metrics{grid-template-columns:repeat(2,1fr)}
    .sidebar{position:fixed;left:0;top:0;transform:translateX(-100%);transition:.2s;box-shadow:0 0 60px rgba(0,0,0,.6)}
    .shell.nav-open .sidebar{transform:translateX(0)}
    .hamb{display:flex}
    .scrim{position:fixed;inset:0;background:rgba(0,0,0,.5);z-index:19;display:none}
    .shell.nav-open .scrim{display:block}
    .page{padding:18px 16px 50px}
    .topbar{padding:14px 16px}
    .kv{grid-template-columns:110px 1fr}
  }
</style>
</head>
<body>

<!-- brand mark reused -->
<svg width="0" height="0" style="position:absolute"><defs>
  <linearGradient id="hpg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2DD4A7"/><stop offset="1" stop-color="#18936F"/></linearGradient>
</defs></svg>

<!-- ===== LOGIN ===== -->
<div id="login">
  <div class="login-card">
    <div class="login-brand">
      <svg class="mark" viewBox="0 0 48 48" fill="none"><rect width="48" height="48" rx="13" fill="url(#hpg)"/><path d="M15 30l5-9 4 5 4-8 5 12" stroke="#04160F" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
      <div><h2>HalalPulse Admin</h2><div class="sub">Control panel · sign in to continue</div></div>
    </div>
    <div class="field"><label class="lbl">Admin password</label>
      <input id="pw" type="password" placeholder="••••••••••" onkeydown="if(event.key==='Enter')doLogin()" /></div>
    <button class="btn primary" style="width:100%;margin-top:4px" onclick="doLogin()">Sign in</button>
    <div id="loginErr" style="color:var(--rose);font-size:12.5px;margin-top:12px;text-align:center"></div>
  </div>
</div>

<!-- ===== APP ===== -->
<div id="app" class="hide">
  <div class="shell" id="shell">
    <div class="scrim" onclick="toggleNav(false)"></div>
    <aside class="sidebar">
      <div class="brand">
        <svg class="mark" viewBox="0 0 48 48" fill="none"><rect width="48" height="48" rx="13" fill="url(#hpg)"/><path d="M15 30l5-9 4 5 4-8 5 12" stroke="#04160F" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
        <div><b>HalalPulse</b><div class="tag">Admin console</div></div>
      </div>
      <nav class="nav" id="nav"></nav>
      <div class="nav-foot">
        <div class="whoami"><span class="dot"></span> Signed in · admin</div>
        <button class="btn sm" onclick="logout()"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/></svg> Log out</button>
      </div>
    </aside>

    <div class="content">
      <div class="topbar">
        <button class="hamb" onclick="toggleNav(true)"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 12h18M3 6h18M3 18h18"/></svg></button>
        <div><h1 id="pageTitle">Overview</h1><div class="crumb" id="pageCrumb">Dashboard summary</div></div>
        <div class="spacer"></div>
        <button class="btn sm" onclick="reloadTab()"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M23 4v6h-6M1 20v-6h6"/><path d="M20.49 9A9 9 0 005.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 013.51 15"/></svg> Refresh</button>
      </div>
      <div class="page">
        <div id="tab-overview"></div>
        <div id="tab-users" class="hide"></div>
        <div id="tab-subs" class="hide"></div>
        <div id="tab-assets" class="hide"></div>
        <div id="tab-monitor" class="hide"></div>
        <div id="tab-compliance" class="hide"></div>
        <div id="tab-userdetail" class="hide"></div>
      </div>
    </div>
  </div>
</div>

<div id="modal-root"></div>

<script>
let KEY = sessionStorage.getItem("hp_admin_key") || "";
let CUR = "overview";
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s==null?"":s).replace(/[&<>"']/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function toast(m){ const t=document.createElement("div"); t.className="toast"; t.textContent=m; document.body.appendChild(t); setTimeout(()=>t.remove(),2400); }

/* ---- inline icon set ---- */
const IC = {
  overview:'<path d="M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z"/>',
  users:'<path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/>',
  subs:'<rect x="1" y="4" width="22" height="16" rx="2"/><path d="M1 10h22"/>',
  assets:'<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>',
  monitor:'<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
  compliance:'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>',
  dollar:'<path d="M12 1v22M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/>',
  trend:'<path d="M23 6l-9.5 9.5-5-5L1 18"/><path d="M17 6h6v6"/>',
  cpu:'<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"/>',
  card:'<rect x="1" y="4" width="22" height="16" rx="2"/><path d="M1 10h22"/>',
  calendar:'<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  alert:'<path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><path d="M12 9v4M12 17h.01"/>',
  db:'<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>',
  bag:'<path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4zM3 6h18M16 10a4 4 0 01-8 0"/>',
  activity:'<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
};
const ic = (name)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${IC[name]||""}</svg>`;

const NAV = [["overview","Overview","Dashboard summary"],["users","Users","Accounts & management"],
  ["subs","Subscriptions","Billing & payments"],["assets","Assets","Content & AI picks"],
  ["monitor","Monitoring","Activity & health"],["compliance","Compliance","Sharia rulings"]];

$("nav").innerHTML = NAV.map(([id,label])=>`<div class="nav-i${id==="overview"?" on":""}" data-tab="${id}" onclick="showTab('${id}')">${ic(id)}<span>${label}</span></div>`).join("");

async function api(action, body){
  const res = await fetch("admin_api.php?action="+action, {
    method: body ? "POST" : "GET",
    headers: { "Content-Type":"application/json", "X-Admin-Key": KEY },
    body: body ? JSON.stringify(body) : undefined,
  });
  if(res.status===403){ throw new Error("forbidden"); }
  return res.json();
}
async function doLogin(){
  KEY = $("pw").value.trim();
  try { await api("stats"); sessionStorage.setItem("hp_admin_key", KEY);
    $("login").classList.add("hide"); $("app").classList.remove("hide"); loadOverview();
  } catch(e){ $("loginErr").textContent = "Wrong password."; }
}
function logout(){ sessionStorage.removeItem("hp_admin_key"); location.reload(); }
function toggleNav(on){ $("shell").classList.toggle("nav-open", on); }

const LOAD = {overview:loadOverview,users:loadUsers,subs:loadSubs,assets:loadAssets,monitor:loadMonitor,compliance:loadCompliance};
let DETAIL_UID = null;
function showTab(name){
  CUR=name; DETAIL_UID=null;
  document.querySelectorAll(".nav-i").forEach(t=>t.classList.toggle("on", t.dataset.tab===name));
  ["overview","users","subs","assets","monitor","compliance","userdetail"].forEach(n=>$("tab-"+n).classList.toggle("hide", n!==name));
  const meta = NAV.find(n=>n[0]===name); $("pageTitle").textContent=meta[1]; $("pageCrumb").textContent=meta[2];
  toggleNav(false); LOAD[name]();
}
function reloadTab(){ if(DETAIL_UID) renderUser(DETAIL_UID); else LOAD[CUR](); toast("Refreshed"); }

const money = (n)=> "$"+Number(n||0).toLocaleString(undefined,{maximumFractionDigits:2});
const dt = (ms)=> ms ? new Date(ms).toLocaleDateString(undefined,{month:"short",day:"numeric"}) : "—";
const dtt = (ms)=> ms ? new Date(ms).toLocaleString(undefined,{month:"short",day:"numeric",hour:"2-digit",minute:"2-digit"}) : "—";
const TIER = {free:"Free",plan1:"Starter",plan2:"Pro",plan3:"Elite"};
const vBadge = (v)=> v?`<span class="badge ${v==="buy"?"b-em":v==="avoid"?"b-rose":"b-warn"}">${v}</span>`:'<span class="dim">—</span>';
const cBadge = (c)=>{ if(!c) return '<span class="dim">—</span>'; const m={halal:"b-em",compliant:"b-em",haram:"b-rose",doubtful:"b-warn"}; return `<span class="badge ${m[c]||"b-neutral"}">${c}</span>`; };
const sBadge = (s)=> s==="active"?'<span class="badge b-em">active</span>':s==="canceled"?'<span class="badge b-rose">canceled</span>':`<span class="badge b-warn">${s}</span>`;
const metric = (icn,cls,v,l)=>`<div class="metric"><div class="ic ${cls}">${ic(icn)}</div><div class="v">${v}</div><div class="l">${l}</div></div>`;
const panel = (title,sub,actions,body,flush)=>`<div class="panel"><div class="panel-h"><div><h3>${title}</h3>${sub?`<div class="sub">${sub}</div>`:""}</div>${actions?`<div class="actions">${actions}</div>`:""}</div><div class="panel-b${flush?" flush":""}">${body}</div></div>`;
const tbl = (head,rows)=>`<div class="tbl-wrap"><table class="tbl"><thead><tr>${head.map(h=>`<th>${h}</th>`).join("")}</tr></thead><tbody>${rows}</tbody></table></div>`;

/* ---------- modal ---------- */
function openModal(title,html){ $("modal-root").innerHTML = `<div class="modal-bg" onclick="if(event.target===this)closeModal()"><div class="modal"><div class="modal-h"><h3>${title}</h3><button class="btn sm x" onclick="closeModal()">Close</button></div><div class="modal-b">${html}</div></div></div>`; }
function closeModal(){ $("modal-root").innerHTML = ""; }

/* ---------- overview ---------- */
async function loadOverview(){
  const s = await api("stats");
  $("tab-overview").innerHTML = `
    <div class="metrics">
      ${metric("users","ic-em",s.users,`Total users${s.banned?` · ${s.banned} banned`:""}`)}
      ${metric("card","ic-violet",s.activeSubs,"Active subscribers")}
      ${metric("dollar","ic-gold",money(s.mrr),"Monthly revenue (MRR)")}
      ${metric("trend","ic-blue",money(s.revenueAll),"Payments collected")}
      ${metric("cpu","ic-em",s.aiPicks,"AI-analyzed assets")}
      ${metric("activity","ic-blue",s.analysesToday,"AI analyses today")}
      ${metric("alert","ic-amber",money(s.aiCostEst),"Est. AI spend")}
      ${metric("calendar","ic-em",s.newUsers7d,"New users · 7 days")}
    </div>
    ${panel("Plan breakdown","Active paid subscribers by tier","",
      `<div class="grid3" style="gap:14px">
        ${[["plan1","Starter","$49.99",s.tiers.plan1],["plan2","Pro","$69.99",s.tiers.plan2],["plan3","Elite","$99.99",s.tiers.plan3]]
          .map(([id,n,p,c])=>`<div class="metric" style="margin:0"><div class="v">${c}</div><div class="l">${n} · ${p}</div></div>`).join("")}
      </div>`)}
    ${panel("Trading activity","","",
      `<div class="grid2"><div><div class="metric" style="margin:0"><div class="v">${s.investments}</div><div class="l">Open positions</div></div></div>
       <div><div class="metric" style="margin:0"><div class="v">${money(s.invested)}</div><div class="l">Total invested by users</div></div></div></div>`)}`;
}

/* ---------- users ---------- */
let USERS=[];
async function loadUsers(){
  const { users } = await api("users"); USERS=users;
  const rows = users.length ? users.map((u,i)=>`<tr>
    <td><div style="font-weight:600">${esc(u.email)||"—"}</div>${u.name?`<div class="cell-sub">${esc(u.name)}</div>`:""}</td>
    <td><span class="badge ${u.status==="active"?"b-em":"b-neutral"} flat">${TIER[u.tier]||u.tier}</span></td>
    <td class="mono">${money(u.funds)}</td>
    <td>${u.positions}</td>
    <td class="dim">${dt(u.created)}</td>
    <td>${u.banned?'<span class="badge b-rose">banned</span>':'<span class="badge b-neutral flat">active</span>'}</td>
    <td><div class="row-actions"><button class="btn sm" onclick="userDetail(${i})">Manage</button></div></td>
  </tr>`).join("") : `<tr><td colspan="7" class="empty">No users yet.</td></tr>`;
  $("tab-users").innerHTML = panel(`${users.length} users`,"Accounts, funds, and access","",tbl(["User","Plan","Funds","Positions","Joined","Status",""],rows),true);
}
function userDetail(i){ openUser(USERS[i].uid); }
function backToUsers(){ showTab("users"); }
function openUser(uid){
  DETAIL_UID = uid;
  document.querySelectorAll(".nav-i").forEach(t=>t.classList.toggle("on", t.dataset.tab==="users"));
  ["overview","users","subs","assets","monitor","compliance"].forEach(n=>$("tab-"+n).classList.add("hide"));
  $("tab-userdetail").classList.remove("hide");
  $("pageTitle").textContent="User detail"; $("pageCrumb").textContent="Full account view";
  toggleNav(false); renderUser(uid);
}
async function renderUser(uid){
  $("tab-userdetail").innerHTML = `<div class="empty">Loading…</div>`;
  const d = await api("user_detail",{uid}); const x=d.user||{}; const m=d.meta||{};
  if(!x.uid){ $("tab-userdetail").innerHTML = `<div class="empty">User not found.</div>`; return; }
  const initial = (x.email||x.name||"?").trim().charAt(0).toUpperCase();
  const usePct = m.perDay ? Math.min(100, Math.round(m.usedToday/m.perDay*100)) : 0;

  const posRows = (d.investments||[]).length ? d.investments.map(p=>`<tr>
    <td class="mono" style="font-weight:700">${p.symbol}</td><td>${esc(p.name)||"—"}</td>
    <td class="dim">${p.cls||"—"}</td><td class="mono">${money(p.amount)}</td>
    <td class="mono dim">${p.entry!=null?Number(p.entry):"—"}</td>${''}</tr>`).join("") : `<tr><td colspan="5" class="empty">No open positions.</td></tr>`;
  const hisRows = (d.history||[]).length ? d.history.map(h=>`<tr>
    <td class="mono" style="font-weight:700">${h.symbol}</td><td class="mono">${money(h.amount)}</td>
    <td class="mono ${Number(h.pl)>=0?'em':'rose'}">${Number(h.pl)>=0?'+':''}${money(h.pl)}</td>
    <td class="dim">${dt(h.date)}</td></tr>`).join("") : `<tr><td colspan="4" class="empty">No trade history.</td></tr>`;
  const payRows = (d.payments||[]).length ? d.payments.map(p=>`<tr>
    <td>${TIER[p.plan]||p.plan}</td><td class="em mono">${money(p.amount)}</td><td class="dim">${dtt(p.at)}</td></tr>`).join("") : `<tr><td colspan="3" class="empty">No payments.</td></tr>`;

  $("tab-userdetail").innerHTML = `
    <div class="uhead">
      <div class="avatar">${initial}</div>
      <div>
        <div class="uname">${esc(x.email)||"(no email)"}</div>
        <div class="umeta">${esc(x.name)||"—"} · joined ${dtt(x.created)} · last active ${x.lastSeen?dtt(x.lastSeen):"never"}</div>
      </div>
      <div class="uspacer">
        <span class="badge ${x.status==="active"?"b-em":"b-neutral"}">${TIER[x.tier]||x.tier}${x.status==="active"?"":" · "+x.status}</span>
        ${x.banned==1?'<span class="badge b-rose">suspended</span>':'<span class="badge b-em flat">active</span>'}
        <button class="btn sm" onclick="backToUsers()"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg> Back to users</button>
      </div>
    </div>

    <div class="metrics">
      ${metric("dollar","ic-gold",money(x.funds),"Wallet funds")}
      ${metric("trend",Number(x.realized)>=0?"ic-em":"ic-rose",money(x.realized),"Realized P/L")}
      ${metric("bag","ic-blue",money(m.invested),`Invested · ${m.positions||0} positions`)}
      ${metric("cpu","ic-violet",`${m.usedToday||0}/${m.perDay||0}`,"AI analyses today")}
    </div>

    <div class="cols" style="margin-top:16px">
      <div>
        ${panel("Account","","",`<div class="kv">
          <div class="k">Email</div><div>${esc(x.email)||"—"}</div>
          <div class="k">Name</div><div>${esc(x.name)||"—"}</div>
          <div class="k">User ID</div><div class="mono dim" style="font-size:11px;word-break:break-all">${x.uid}</div>
          <div class="k">Risk profile</div><div>${esc(x.risk)||"—"}</div>
          <div class="k">Onboarded</div><div>${x.onboarded==1?"Yes":"No"}</div>
          <div class="k">Currency</div><div>${esc(x.currency)||"USD"}</div>
          <div class="k">Joined</div><div>${dtt(x.created)}</div>
          <div class="k">Last active</div><div>${x.lastSeen?dtt(x.lastSeen):"never"}</div>
        </div>`)}

        ${panel("Admin note","Private — only visible here","",`
          <textarea id="u_note" rows="3" placeholder="Internal note about this user (support history, flags, context)…">${esc(x.admin_note||"")}</textarea>
          <button class="btn sm primary" style="margin-top:10px" onclick="uSaveNote('${x.uid}')">Save note</button>
        `)}

        ${panel("Wallet & analysis","","",`
          <div class="field"><label class="lbl">Funds (USD)</label>
            <div style="display:flex;gap:8px"><input id="u_funds" type="number" step="0.01" value="${x.funds!=null?x.funds:0}" />
            <button class="btn sm primary" onclick="uSetFunds('${x.uid}')">Save</button></div></div>
          <label class="lbl">Daily analysis usage</label>
          <div class="muted" style="font-size:12.5px;margin-top:4px">${m.usedToday||0} of ${m.perDay||0} used today (${TIER[m.effTier]||m.effTier})</div>
          <div class="use-bar"><span style="width:${usePct}%"></span></div>
          <button class="btn sm warn" style="margin-top:12px" onclick="uReset('${x.uid}')">Reset trial usage</button>
        `)}
      </div>

      <div>
        ${panel("Subscription","","",`<div class="kv">
          <div class="k">Plan</div><div>${TIER[x.tier]||x.tier}</div>
          <div class="k">Status</div><div>${sBadge(x.status)}</div>
          <div class="k">Renews</div><div>${x.current_period_end?dt(x.current_period_end*1000):"—"}</div>
          <div class="k">Stripe customer</div><div class="mono dim" style="font-size:11px">${x.stripe_customer_id||"—"}</div>
          <div class="k">Stripe sub</div><div class="mono dim" style="font-size:11px">${x.stripe_subscription_id||"—"}</div>
        </div>
        <div class="divider"></div>
        <label class="lbl">Set plan</label>
        <div class="chips" style="margin-top:7px">${["free","plan1","plan2","plan3"].map(t=>`<button class="btn sm ${t===x.tier?'primary':''}" onclick="uTier('${x.uid}','${t}')">${TIER[t]}</button>`).join("")}</div>
        <div class="chips" style="margin-top:10px">
          ${x.status==="active"?`<button class="btn sm warn" onclick="uSub('cancel_sub','${x.uid}','Cancel this subscription?')">Cancel sub</button>`:`<button class="btn sm" onclick="uSub('reactivate_sub','${x.uid}')">Reactivate</button>`}
          <button class="btn sm" onclick="uExtend('${x.uid}')">Extend +30 days</button>
          ${x.stripe_customer_id?`<a class="btn sm" href="https://dashboard.stripe.com/test/customers/${x.stripe_customer_id}" target="_blank" rel="noopener" style="text-decoration:none">View in Stripe ↗</a>`:""}
        </div>`)}

        ${panel("Danger zone","Irreversible actions","",`
          <div class="chips">
            ${x.banned==1?`<button class="btn sm" onclick="uBan('${x.uid}',0)">Un-ban account</button>`:`<button class="btn sm warn" onclick="uBan('${x.uid}',1)">Ban / suspend</button>`}
            <button class="btn sm danger" onclick="uDelete('${x.uid}')">Delete user permanently</button>
          </div>`).replace('class="panel"','class="panel danger-panel"')}
      </div>
    </div>

    ${panel("Open positions","","",tbl(["Symbol","Name","Class","Amount","Entry"],posRows),true)}
    ${panel("Trade history","Last 40 closed trades","",tbl(["Symbol","Amount","P/L","Closed"],hisRows),true)}
    <div class="cols" style="margin-top:16px">
      ${panel("Payment history","","",tbl(["Plan","Amount","Date"],payRows),true)}
      ${panel("Watchlist",`${(d.watchlist||[]).length} symbols`,"",`<div class="chips">${(d.watchlist||[]).length?d.watchlist.map(s=>`<span class="wl-chip">${s}</span>`).join(""):'<span class="dim">Empty.</span>'}</div>`)}
    </div>
    ${panel("Activity","Recent events for this user","",tbl(["Time","Event","Detail"],
      (d.activity||[]).length ? d.activity.map(l=>`<tr><td class="dim">${dtt(l.at)}</td><td class="mono">${esc(l.event)}</td><td class="dim">${esc(l.detail)||""}</td></tr>`).join("")
      : `<tr><td colspan="3" class="empty">No activity recorded yet for this user.</td></tr>`),true)}`;
}
async function uSaveNote(uid){ await api("set_note",{uid,note:$("u_note").value}); toast("Note saved"); }
async function uSetFunds(uid){ await api("set_funds",{uid,funds:parseFloat($("u_funds").value)||0}); toast("Funds updated"); renderUser(uid); }
async function uReset(uid){ if(!confirm("Reset this user's daily analysis usage?"))return; await api("reset_trial",{uid}); toast("Trial usage reset"); renderUser(uid); }
async function uBan(uid,b){ if(b&&!confirm("Suspend this account? They will be locked out immediately."))return; await api("ban_user",{uid,banned:b}); toast(b?"User banned":"User un-banned"); renderUser(uid); }
async function uDelete(uid){ if(!confirm("PERMANENTLY delete this user and all their data? This cannot be undone."))return; await api("delete_user",{uid}); toast("User deleted"); backToUsers(); }
async function uTier(uid,tier){ await api("set_tier",{uid,tier}); toast("Plan set to "+(TIER[tier]||tier)); renderUser(uid); }
async function uSub(action,uid,c){ if(c&&!confirm(c))return; await api(action,{uid}); toast("Done"); renderUser(uid); }
async function uExtend(uid){ await api("extend_sub",{uid,days:30}); toast("Extended 30 days"); renderUser(uid); }

/* ---------- subscriptions ---------- */
async function loadSubs(){
  const { subs } = await api("subs"); const { payments, total } = await api("payments");
  const subRows = subs.length ? subs.map(s=>`<tr>
    <td style="font-weight:600">${esc(s.email)||s.uid}</td>
    <td>${TIER[s.tier]||s.tier}</td>
    <td>${sBadge(s.status)}</td>
    <td class="dim">${s.current_period_end?dt(s.current_period_end*1000):"—"}</td>
    <td class="mono dim" style="font-size:11px">${s.stripe_subscription_id||"—"}</td>
    <td><div class="row-actions">
      ${s.status==="active"?`<button class="btn sm warn" onclick="subAct('cancel_sub','${s.uid}','Cancel this subscription?')">Cancel</button>`:`<button class="btn sm" onclick="subAct('reactivate_sub','${s.uid}')">Reactivate</button>`}
      <button class="btn sm" onclick="subExtend('${s.uid}')">+30d</button>
    </div></td></tr>`).join("") : `<tr><td colspan="6" class="empty">No subscriptions yet.</td></tr>`;
  const payRows = payments.length ? payments.map(p=>`<tr><td class="dim">${dtt(p.at)}</td><td>${esc(p.email)||p.uid}</td><td>${TIER[p.plan]||p.plan}</td><td class="em mono">${money(p.amount)}</td></tr>`).join("")
    : `<tr><td colspan="4" class="empty">No payments recorded yet. New Stripe checkouts appear here automatically.</td></tr>`;
  $("tab-subs").innerHTML =
    panel("Subscriptions","Manage billing status per user","",tbl(["User","Plan","Status","Renews","Stripe ID",""],subRows),true) +
    panel("Payment history",`Total collected: ${money(total)}`,"",tbl(["Date","User","Plan","Amount"],payRows),true);
}
async function subAct(action,uid,c){ if(c&&!confirm(c))return; await api(action,{uid}); toast("Done"); loadSubs(); }
async function subExtend(uid){ await api("extend_sub",{uid,days:30}); toast("Extended 30 days"); loadSubs(); }

/* ---------- assets ---------- */
let ASSET_SYMS = [];
async function loadAssets(){
  const d = await api("assets");
  ASSET_SYMS = (d.assets||[]).filter(a=>!a.catalogOff).map(a=>({symbol:a.symbol,name:a.name,cls:a.cls}));
  const settings = panel("Content settings","Trial stocks & app-wide announcement","",
    `<div class="grid2">
      <div class="field"><label class="lbl">Free-trial stocks (comma-separated)</label>
        <div style="display:flex;gap:8px"><input id="trialInput" value="${(d.trialStocks||[]).join(", ")}" /><button class="btn sm primary" onclick="saveTrial()">Save</button></div>
        <div class="dim" style="font-size:11.5px">Shown to everyone who hasn't subscribed.</div></div>
      <div class="field"><label class="lbl">Announcement banner</label>
        <div style="display:flex;gap:8px"><input id="annInput" value="${esc(d.announcement||"")}" placeholder="e.g. Markets closed for holiday" /><button class="btn sm primary" onclick="saveAnn()">Save</button></div>
        <div class="dim" style="font-size:11.5px">Shown at the top of the app. Blank = hidden.</div></div>
    </div>`);
  const addBar = panel("Add a stock to the catalog","Adds it to the live universe, then runs a fresh AI analysis (Claude + web search, ~30s)",
    `<button class="btn sm" id="discoverBtn" onclick="discoverNew()">${ic("assets")} New analyze</button><button class="btn sm" id="analyzeAllBtn" onclick="analyzeAll()">${ic("assets")} Analyze all (${ASSET_SYMS.length})</button>`,
    `<div style="display:flex;gap:8px;align-items:flex-end;flex-wrap:wrap">
       <div class="field" style="flex:1;min-width:100px"><label class="lbl">Symbol</label><input id="newSym" placeholder="AAPL" style="text-transform:uppercase" /></div>
       <div class="field" style="flex:2;min-width:150px"><label class="lbl">Name</label><input id="newName" placeholder="Apple Inc." /></div>
       <div class="field" style="flex:1;min-width:110px"><label class="lbl">Sector</label><input id="newSector" placeholder="Technology" /></div>
       <div class="field" style="min-width:100px"><label class="lbl">Type</label><select id="newCls"><option value="stock">Stock</option><option value="crypto">Crypto</option></select></div>
       <button class="btn primary" id="addBtn" onclick="analyzeStock()">Add &amp; analyze</button>
     </div>
     <div class="dim" style="font-size:11.5px;margin-top:8px">The stock is added to the database catalog, so it appears on user dashboards immediately (live price pulled from the market feed). The AI analysis fills in the verdict &amp; levels.</div>`);
  const rows = (d.assets||[]).map(a=>`<tr${a.catalogOff?' style="opacity:.4"':a.disabled?' style="opacity:.6"':''}>
    <td class="mono" style="font-weight:700">${a.symbol}</td>
    <td>${esc(a.name||"")}<div class="dim" style="font-size:11px">${esc(a.sector||"")} · ${a.cls}</div></td>
    <td>${a.hasAi?vBadge(a.verdict):'<span class="badge b-warn flat">no AI</span>'}</td>
    <td class="mono">${a.score!=null?a.score:"—"}</td>
    <td>${cBadge(a.compliance)}</td>
    <td>${a.catalogOff?'<span class="badge b-rose">off</span>':a.disabled?'<span class="badge b-rose">hidden</span>':'<span class="badge b-em flat">live</span>'}</td>
    <td><div class="row-actions">
      <button class="btn sm" onclick='rerunAI(${JSON.stringify(a.symbol)},${JSON.stringify(a.name||"")},${JSON.stringify(a.cls)})'>${a.hasAi?"Re-run AI":"Analyze"}</button>
      <button class="btn sm" onclick='editPick(${JSON.stringify(a.symbol)},${JSON.stringify(a.verdict||"")},${a.score!=null?a.score:"null"})'>Edit AI</button>
      <button class="btn sm" onclick="toggleAsset('${a.symbol}',${a.disabled?0:1})">${a.disabled?"Show":"Hide"}</button>
      <button class="btn sm danger" onclick='delAsset(${JSON.stringify(a.symbol)})'>Delete</button>
    </div></td></tr>`).join("");
  $("tab-assets").innerHTML = settings + addBar + panel(`${(d.assets||[]).length} assets`,"The master catalog. Hide, edit AI verdicts, or remove assets.","",tbl(["Symbol","Name","AI verdict","Score","Compliance","Status",""],rows),true);
}
async function analyzeStock(){
  const sym=$("newSym").value.trim().toUpperCase(), name=$("newName").value.trim(), sector=$("newSector").value.trim(), cls=$("newCls").value;
  if(!sym){ toast("Enter a symbol"); return; }
  const btn=$("addBtn"); btn.disabled=true; const orig=btn.textContent;
  try{
    btn.textContent="Adding…";
    const s=await api("asset_save",{symbol:sym,name,sector,cls});
    if(s.error){ toast(s.error); btn.disabled=false; btn.textContent=orig; return; }
    btn.textContent="Analyzing… (~30s)";
    const r=await api("ai_analyze_one",{symbol:sym,name,cls});
    toast(r.error ? (sym+" added; AI failed: "+r.error) : `${r.symbol} added: ${r.verdict||"done"} (score ${r.score??"—"})`);
    loadAssets();
  }catch(e){ toast("Failed"); }
  btn.disabled=false; btn.textContent=orig;
}
async function rerunAI(sym,name,cls){
  toast(`Analyzing ${sym}… (~30s)`);
  try{ const r=await api("ai_analyze_one",{symbol:sym,name:name||sym,cls:cls||"stock"});
    if(r.error){ toast(r.error); } else { toast(`${sym}: ${r.verdict||"done"} (score ${r.score??"—"})`); loadAssets(); }
  }catch(e){ toast("Analysis failed"); }
}
async function discoverNew(){
  const n = parseInt(prompt("How many NEW assets should the AI find and add? (they won't duplicate existing ones)", "30"), 10);
  if(!n || n < 1){ return; }
  const dbtn=$("discoverBtn"); if(dbtn){ dbtn.disabled=true; dbtn.textContent="Finding new assets…"; }
  let found=[];
  try{ const r=await api("discover_assets",{count:n});
    if(r.error){ toast(r.error); if(dbtn){ dbtn.disabled=false; dbtn.textContent="New analyze"; } return; }
    found=r.assets||[];
  }catch(e){ toast("Discovery failed"); if(dbtn){ dbtn.disabled=false; dbtn.textContent="New analyze"; } return; }
  const have=new Set(ASSET_SYMS.map(a=>a.symbol));
  const fresh=found.filter(a=>!have.has(a.symbol));
  if(!fresh.length){ toast("No new assets found (all were duplicates)"); if(dbtn){ dbtn.disabled=false; dbtn.textContent="New analyze"; } return; }
  if(!confirm(`Found ${fresh.length} new assets:\n${fresh.map(a=>a.symbol).join(", ")}\n\nAdd them to the catalog and run AI analysis on each? This runs one at a time and can take several minutes. Keep this tab open.`)){
    if(dbtn){ dbtn.disabled=false; dbtn.textContent="New analyze"; } return;
  }
  let ok=0;
  for(let i=0;i<fresh.length;i++){
    const a=fresh[i];
    if(dbtn) dbtn.textContent=`Adding ${i+1}/${fresh.length}…`;
    try{ await api("asset_save",{symbol:a.symbol,name:a.name,cls:a.cls}); const r=await api("ai_analyze_one",{symbol:a.symbol,name:a.name,cls:a.cls}); if(r&&r.ok) ok++; }catch(e){}
  }
  if(dbtn){ dbtn.disabled=false; dbtn.textContent="New analyze"; }
  toast(`Added ${fresh.length} new · analyzed ${ok}`); loadAssets();
}
async function delAsset(sym){
  if(!confirm(`Remove ${sym} from the catalog? It will disappear from user dashboards and its AI analysis is deleted.`)) return;
  await api("asset_delete",{symbol:sym}); toast(sym+" removed"); loadAssets();
}
async function analyzeAll(){
  const syms=[...ASSET_SYMS];
  if(!syms.length){ toast("No assets"); return; }
  if(!confirm(`Run a fresh AI analysis on all ${syms.length} assets? This runs one at a time and can take several minutes. Keep this tab open.`)) return;
  const btn=$("analyzeAllBtn"); if(btn) btn.disabled=true;
  let ok=0;
  for(let i=0;i<syms.length;i++){
    if(btn) btn.textContent=`Analyzing ${i+1}/${syms.length}…`;
    try{ const r=await api("ai_analyze_one",{symbol:syms[i].symbol,name:syms[i].name,cls:syms[i].cls}); if(r&&r.ok) ok++; }catch(e){}
  }
  toast(`Analyzed ${ok}/${syms.length}`); loadAssets();
}
async function saveTrial(){ const syms=$("trialInput").value.split(",").map(s=>s.trim().toUpperCase()).filter(Boolean); await api("set_trial",{symbols:syms}); toast("Trial stocks saved"); loadAssets(); }
async function saveAnn(){ await api("set_announcement",{text:$("annInput").value}); toast("Announcement saved"); }
async function toggleAsset(sym,disabled){ await api("toggle_asset",{symbol:sym,disabled:!!disabled}); toast(disabled?sym+" hidden":sym+" shown"); loadAssets(); }
function editPick(sym,verdict,score){
  openModal(`Edit AI pick · ${sym}`,`
    <div class="dim" style="font-size:12.5px;margin-bottom:14px">Overrides what users see for ${sym}. Leave a field blank to keep it.</div>
    <div class="grid2">
      <div class="field"><label class="lbl">Verdict</label><select id="e_verdict"><option value="">— keep —</option>${["buy","hold","avoid"].map(v=>`<option value="${v}" ${v===verdict?"selected":""}>${v}</option>`).join("")}</select></div>
      <div class="field"><label class="lbl">Score (0–100)</label><input id="e_score" type="number" min="0" max="100" value="${score!=null?score:""}" /></div>
    </div>
    <div class="grid3">
      <div class="field"><label class="lbl">Stop-loss %</label><input id="e_sl" type="number" step="0.1" placeholder="8" /></div>
      <div class="field"><label class="lbl">Target 1 %</label><input id="e_t1" type="number" step="0.1" placeholder="15" /></div>
      <div class="field"><label class="lbl">Term</label><input id="e_term" placeholder="short / long" /></div>
    </div>
    <div class="field"><label class="lbl">Reason / note</label><textarea id="e_reason" rows="3" placeholder="Optional analyst note shown to users"></textarea></div>
    <button class="btn primary" onclick="savePick('${sym}')">Save override</button>
  `);
}
async function savePick(sym){
  const b={symbol:sym}; const v=$("e_verdict").value; if(v)b.verdict=v;
  if($("e_score").value!=="")b.score=$("e_score").value; if($("e_sl").value!=="")b.slPct=$("e_sl").value;
  if($("e_t1").value!=="")b.t1Pct=$("e_t1").value; if($("e_term").value!=="")b.term=$("e_term").value;
  if($("e_reason").value!=="")b.reason=$("e_reason").value;
  await api("ai_pick_set",b); toast(sym+" updated"); closeModal(); loadAssets();
}

/* ---------- monitoring ---------- */
async function loadMonitor(){
  const d = await api("monitor"); const h=d.health||{}; const chart=d.chart||[];
  const maxS=Math.max(1,...chart.map(c=>c.signups));
  const bars = `<div class="bars">${chart.map(c=>`<div class="col" title="${c.day}: ${c.signups} signups"><div class="n">${c.signups||""}</div><div class="bar" style="height:${Math.round(c.signups/maxS*100)}%"></div><div class="bl">${c.day}</div></div>`).join("")}</div>`;
  const logRows = (d.logs||[]).length ? d.logs.map(l=>`<tr>
    <td class="dim">${dtt(l.at)}</td>
    <td><span class="badge ${l.level==="error"?"b-rose":l.level==="warn"?"b-warn":"b-neutral"} flat">${l.level}</span></td>
    <td class="mono">${esc(l.event)}</td><td class="dim">${esc(l.detail)||""}</td></tr>`).join("")
    : `<tr><td colspan="4" class="empty">No activity logged yet. Signups, payments, and admin actions appear here as they happen.</td></tr>`;
  $("tab-monitor").innerHTML = `
    <div class="metrics">
      ${metric("db","ic-em","OK","Database")}
      ${metric("activity","ic-blue",h.analysesToday||0,"Analyses today")}
      ${metric("alert","ic-amber",money(h.aiCostEst),"Est. AI spend")}
      ${metric("alert",h.errors7d?"ic-rose":"ic-em",h.errors7d||0,"Errors · 7 days")}
    </div>
    ${panel("Signups · last 14 days","New user registrations per day","",bars)}
    ${panel("Activity log","Most recent 60 events","",tbl(["Time","Level","Event","Detail"],logRows),true)}`;
}

/* ---------- compliance ---------- */
async function loadCompliance(){
  const { rulings } = await api("compliance_get");
  const sel = (name,cur,opts)=>`<select data-f="${name}">${opts.map(o=>`<option value="${o}" ${o===cur?"selected":""}>${o||"—"}</option>`).join("")}</select>`;
  const syms = Object.keys(rulings).sort();
  const rows = syms.map(sym=>{ const r=rulings[sym]; return `<tr data-sym="${sym}">
    <td class="mono" style="font-weight:700">${sym}</td>
    <td>${sel("musaffa",r.musaffa||"unknown",["halal","doubtful","haram","unknown"])}</td>
    <td>${sel("zoya",r.zoya||"unknown",["halal","doubtful","haram","unknown"])}</td>
    <td>${sel("yaqeen",r.yaqeen||"unknown",["halal","doubtful","haram","unknown"])}</td>
    <td>${sel("overall",r.overall||"",["","compliant","doubtful","haram"])}</td>
    <td><input data-f="note" value="${(r.note||"").replace(/"/g,"&quot;")}" style="width:160px" /></td>
    <td><button class="btn sm primary" onclick="saveComp('${sym}',this)">Save</button></td></tr>`; }).join("");
  $("tab-compliance").innerHTML = panel(`${syms.length} rulings`,'"haram" (any source) or overall="haram" hides the asset from the app',"",
    tbl(["Symbol","Musaffa","Zoya","Yaqeen","Overall (force)","Note",""],rows),true);
}
async function saveComp(sym, btn){
  const tr = btn.closest("tr"); const get = (f)=> tr.querySelector(`[data-f="${f}"]`).value;
  await api("compliance_set", { symbol:sym, musaffa:get("musaffa"), zoya:get("zoya"), yaqeen:get("yaqeen"), overall:get("overall"), note:get("note") });
  toast(sym+" saved");
}

// auto-enter if key already stored
if(KEY){ api("stats").then(()=>{ $("login").classList.add("hide"); $("app").classList.remove("hide"); loadOverview(); }).catch(()=>{ sessionStorage.removeItem("hp_admin_key"); KEY=""; }); }
</script>
</body>
</html>
