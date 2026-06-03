/* 데일리 뉴스 브리핑 — 렌더러 (의존성 없음) */

const $ = (s) => document.querySelector(s);
const esc = (s) =>
  String(s == null ? "" : s).replace(/[&<>"]/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])
  );
const dirClass = (up) => (up ? "up" : "down");
const arrow = (up) => (up ? "▲" : "▼");

/* ---------- 섹션 렌더러 ---------- */

function newsList(items = []) {
  if (!items.length) return `<div class="card"><div class="item"><p class="item-s">수집 불가</p></div></div>`;
  const rows = items
    .map(
      (n) => `<div class="item">
        <p class="item-t">${esc(n.emoji || "")} ${esc(n.title)}</p>
        ${n.summary ? `<p class="item-s">${esc(n.summary)}</p>` : ""}
      </div>`
    )
    .join("");
  return `<div class="card">${rows}</div>`;
}

function indexTable(rows = []) {
  const body = rows
    .map(
      (r) => `<tr>
        <td class="nm">${esc(r.name)}</td>
        <td>${esc(r.close)}</td>
        <td class="${dirClass(r.up)}">${arrow(r.up)} ${esc(r.change)}</td>
      </tr>`
    )
    .join("");
  return `<div class="card"><table class="tbl">
    <thead><tr><th>지수</th><th>종가</th><th>등락</th></tr></thead>
    <tbody>${body}</tbody></table></div>`;
}

function fearGreed(fg) {
  if (!fg) return "";
  const colorFor = (v) =>
    v >= 75 ? "#ff5c6c" : v >= 55 ? "#ff9f43" : v >= 45 ? "#ffd34e" : v >= 25 ? "#37c98b" : "#3aa0ff";
  const c = colorFor(fg.value);
  return `<div class="card fg">
    <div class="fg-val" style="color:${c}">${esc(fg.value)}</div>
    <span class="fg-lvl" style="background:${c}22;color:${c}">${esc(fg.level)}</span>
    <div class="fg-bar"><span class="dot" style="left:${Math.max(0, Math.min(100, fg.value))}%"></span></div>
    <div class="fg-hist">
      <div>전일<b>${esc(fg.prevDay)}</b></div>
      <div>1주 전<b>${esc(fg.weekAgo)}</b></div>
      <div>1개월 전<b>${esc(fg.monthAgo)}</b></div>
    </div>
  </div>`;
}

function krStockTable(rows = []) {
  const body = rows
    .map(
      (r) => `<tr>
        <td><span class="nm">${esc(r.name)}</span><br><span class="sub">${esc(r.code)}</span></td>
        <td>${esc(r.close)}<br><span class="sub">52주 ${esc(r.range52w)}</span></td>
        <td class="${dirClass(r.up)}">${arrow(r.up)} ${esc(r.change)}<br><span class="sub">YTD ${esc(r.ytd)}</span></td>
      </tr>`
    )
    .join("");
  return `<div class="card"><table class="tbl">
    <thead><tr><th>종목</th><th>종가</th><th>등락</th></tr></thead>
    <tbody>${body}</tbody></table></div>`;
}

function globalStockTable(rows = []) {
  const body = rows
    .map(
      (r) => `<tr>
        <td class="nm">${esc(r.ticker)}</td>
        <td>${esc(r.close)}</td>
        <td class="${dirClass(r.up)}">${arrow(r.up)} ${esc(r.change)}</td>
      </tr>`
    )
    .join("");
  return `<div class="card"><table class="tbl">
    <thead><tr><th>티커</th><th>종가</th><th>등락</th></tr></thead>
    <tbody>${body}</tbody></table></div>`;
}

function themes(t = {}) {
  const defs = [
    ["ai", "🤖 AI"], ["smr", "⚛️ SMR"], ["quantum", "🔬 양자"],
    ["medical", "🩺 AI 메디컬"], ["datacenter", "🏢 데이터센터"],
    ["optics", "💡 광통신"], ["robotics", "🦾 휴머노이드/로보틱스"],
  ];
  const blocks = defs
    .map(([k, label]) => {
      const items = t[k] || [];
      const lines = items.length
        ? items.map((i) => `<p class="theme-i">${esc(i.title)}${i.summary ? ` <span class="s">— ${esc(i.summary)}</span>` : ""}</p>`).join("")
        : `<p class="theme-i s">특이사항 없음</p>`;
      return `<div class="theme"><p class="theme-h">${label}</p>${lines}</div>`;
    })
    .join("");
  return `<div class="card">${blocks}</div>`;
}

function ipo(d = {}) {
  const f = d.fixed || {};
  const fixed = `<div class="card">
    <div class="ipo-grp-h">고정 추적 4사</div>
    <div class="ipo-fixed">
      <div class="ipo-row"><b>⚛️ Quantinuum</b><br>${esc(f.quantinuum || "특이사항 없음")}</div>
      <div class="ipo-row"><b>🧠 Cerebras</b><br>${esc(f.cerebras || "특이사항 없음")}</div>
      <div class="ipo-row"><b>🤖 Anthropic</b><br>${esc(f.anthropic || "특이사항 없음")}</div>
      <div class="ipo-row"><b>🚀 SpaceX</b><br>${esc(f.spacex || "특이사항 없음")}</div>
    </div></div>`;

  const grp = (title, arr) => {
    const rows = (arr && arr.length)
      ? arr.map((x) => `<div class="ipo-row"><b>${esc(x.name)}</b> — ${esc(x.summary)}</div>`).join("")
      : `<div class="ipo-row s" style="color:var(--txt-dim)">금일 특이사항 없음</div>`;
    return `<div class="card" style="margin-top:10px"><div class="ipo-grp-h">${title}</div>${rows}</div>`;
  };

  let html = fixed + grp("🇺🇸 미국 빅테크/유니콘", d.usUnicorns) + grp("🇨🇳 중국/아시아 빅테크", d.chinaAsia);
  if (d.thisWeek && d.thisWeek.length) html += grp("📅 이번 주 상장 예정", d.thisWeek);
  return html;
}

/* ---------- 전체 조립 ---------- */

const SECTIONS = [
  { id: "s1", n: "1", icon: "🇰🇷", title: "한국 주요뉴스" },
  { id: "s2", n: "2", icon: "🌍", title: "세계 주요뉴스" },
  { id: "s3", n: "3", icon: "📊", title: "세계 증시 현황" },
  { id: "s4", n: "4", icon: "🇰🇷💾", title: "한국 반도체/IT 주가" },
  { id: "s5", n: "5", icon: "🇰🇷💾", title: "한국 반도체/IT 뉴스" },
  { id: "s6", n: "6", icon: "🌐💾", title: "글로벌 반도체주" },
  { id: "s7", n: "7", icon: "🌐💾", title: "세계 반도체/IT 뉴스" },
  { id: "s8", n: "8", icon: "🤖💡", title: "반도체/IT 기술뉴스" },
  { id: "s9", n: "9", icon: "🧠⚛️", title: "AI/SMR/양자/메디컬/IDC/광통신/로보틱스" },
  { id: "s10", n: "10", icon: "🚀💰", title: "빅테크 IPO 동향" },
  { id: "s11", n: "11", icon: "🎯", title: "종합요약 Top 4" },
];

function secHead(s) {
  return `<h2 class="sec-h"><span class="num">${s.n}</span>${s.icon} ${esc(s.title)}</h2>`;
}

function render(d) {
  $("#stamp").textContent = new Date(d.generatedAt).toLocaleString("ko-KR", {
    year: "numeric", month: "long", day: "numeric", weekday: "short",
    hour: "2-digit", minute: "2-digit",
  });
  $("#market").textContent = d.marketStamp || "";

  // nav chips
  $("#nav").innerHTML = SECTIONS.map((s) => `<a href="#${s.id}">${s.n}. ${esc(s.title.split("/")[0])}</a>`).join("");

  const html = [
    `<section class="sec" id="s1">${secHead(SECTIONS[0])}${newsList(d.koreaNews)}</section>`,
    `<section class="sec" id="s2">${secHead(SECTIONS[1])}${newsList(d.worldNews)}</section>`,
    `<section class="sec" id="s3">${secHead(SECTIONS[2])}${indexTable(d.indices)}
        <h2 class="sec-h" style="margin-top:14px">😱 공포·탐욕 지수</h2>${fearGreed(d.fearGreed)}</section>`,
    `<section class="sec" id="s4">${secHead(SECTIONS[3])}${krStockTable(d.koreaSemiStocks)}</section>`,
    `<section class="sec" id="s5">${secHead(SECTIONS[4])}${newsList(d.koreaSemiNews)}</section>`,
    `<section class="sec" id="s6">${secHead(SECTIONS[5])}${globalStockTable(d.globalSemiStocks)}</section>`,
    `<section class="sec" id="s7">${secHead(SECTIONS[6])}${newsList(d.globalSemiNews)}</section>`,
    `<section class="sec" id="s8">${secHead(SECTIONS[7])}${newsList(d.techNews)}</section>`,
    `<section class="sec" id="s9">${secHead(SECTIONS[8])}${themes(d.themes)}</section>`,
    `<section class="sec" id="s10">${secHead(SECTIONS[9])}${ipo(d.ipo)}</section>`,
    `<section class="sec top" id="s11">${secHead(SECTIONS[10])}${newsList(d.topSummary)}</section>`,
    `<p class="note">※ 인용은 저작권 준수 / 일부 항목 '수집 불가' 표기 가능</p>`,
  ].join("");

  $("#app").innerHTML = html;
  $("#status").textContent = "최종 갱신: " + new Date().toLocaleTimeString("ko-KR");
}

/* ---------- 로드 ---------- */

async function load() {
  try {
    const res = await fetch("data/latest.json?t=" + Date.now());
    if (!res.ok) throw new Error("HTTP " + res.status);
    render(await res.json());
  } catch (e) {
    // file:// 등으로 fetch 실패 시 안내
    $("#app").innerHTML = `<div class="card"><div class="item">
      <p class="item-t">⚠️ 데이터를 불러올 수 없습니다</p>
      <p class="item-s">로컬 파일로 직접 열면 브라우저 보안정책(CORS)으로 JSON을 못 읽습니다.<br>
      터미널에서 아래를 실행한 뒤 <b>http://localhost:8000</b> 으로 접속하세요:</p>
      <p class="item-s" style="margin-top:8px;font-family:monospace;color:var(--accent)">
      cd ~/news-briefing &amp;&amp; python3 -m http.server 8000</p>
      <p class="item-s" style="margin-top:8px">오류: ${esc(e.message)}</p>
    </div></div>`;
  }
}

$("#refresh").addEventListener("click", load);
load();
