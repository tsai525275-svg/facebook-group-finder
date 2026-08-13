"use client";

import { useMemo, useState } from "react";

type View = "overview" | "tasks" | "groups" | "sheets" | "team" | "settings";

const NAV: { id: View; label: string; icon: string }[] = [
  { id: "overview", label: "總覽", icon: "◈" },
  { id: "tasks", label: "搜尋任務", icon: "⌕" },
  { id: "groups", label: "社團名單", icon: "◉" },
  { id: "sheets", label: "Google 試算表", icon: "▦" },
  { id: "team", label: "團隊成員", icon: "◌" },
  { id: "settings", label: "系統設定", icon: "⚙" },
];

const groups = [
  ["胡志明市", "越南投資／房地產", "Bất Động Sản Việt Nam", "越南房地產", "113 萬", "公開"],
  ["河內市", "越南投資／房地產", "Bất Động Sản Hà Nội", "河內房地產", "75 萬", "公開"],
  ["峴港市", "越南投資／房地產", "Mua Bán Nhà Đất Đà Nẵng", "峴港房地產買賣", "50 萬", "公開"],
  ["台越商務", "台灣人在越南", "Taiwanese in Vietnam Business", "台灣人在越南商務", "8.4 萬", "私密"],
  ["平陽省", "越南投資／房地產", "Nhà Đất Bình Dương", "平陽房地產", "6.9 萬", "公開"],
];

export default function Home() {
  const [signedIn, setSignedIn] = useState(false);
  const [view, setView] = useState<View>("overview");
  const [modal, setModal] = useState(false);
  const [query, setQuery] = useState("");
  const [toast, setToast] = useState("");
  const filtered = useMemo(() => groups.filter((g) => g.join(" ").toLowerCase().includes(query.toLowerCase())), [query]);

  if (!signedIn) return <Login onLogin={() => setSignedIn(true)} />;

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <Brand compact />
        <div className="workspace"><span>VG</span><div><b>VietGroup 研究團隊</b><small>專業版</small></div><i>⌄</i></div>
        <nav>{NAV.map((n) => <button key={n.id} className={view === n.id ? "active" : ""} onClick={() => setView(n.id)}><span>{n.icon}</span>{n.label}</button>)}</nav>
        <div className="connection"><div><span className="pulse" />搜尋助手已連線</div><small>Chrome 擴充功能運作中</small></div>
        <button className="profile" onClick={() => setSignedIn(false)}><span>YC</span><div><b>Yuan Cheng</b><small>admin@vietgroup.io</small></div><i>⋯</i></button>
      </aside>
      <section className="content">
        <header><div><small>市場智情工作台</small><h1>{NAV.find((n) => n.id === view)?.label}</h1></div><div className="header-actions"><button className="icon-btn">⌕</button><button className="icon-btn">◌</button><button className="primary" onClick={() => setModal(true)}>＋ 建立搜尋任務</button></div></header>
        {view === "overview" && <Overview onNew={() => setModal(true)} />}
        {view === "groups" && <Groups query={query} setQuery={setQuery} filtered={filtered} />}
        {view === "tasks" && <Tasks onNew={() => setModal(true)} />}
        {view === "sheets" && <Sheets onConnect={() => showToast("已啟動 Google 授權連線", setToast)} />}
        {view === "team" && <Team />}
        {view === "settings" && <Settings />}
      </section>
      {modal && <TaskModal onClose={() => setModal(false)} onCreate={() => { setModal(false); setView("tasks"); showToast("搜尋任務已建立，等待擴充功能接手", setToast); }} />}
      {toast && <div className="toast"><span>✓</span>{toast}</div>}
    </main>
  );
}

function showToast(message: string, setter: (v: string) => void) { setter(message); setTimeout(() => setter(""), 2800); }

function Brand({ compact = false }: { compact?: boolean }) { return <div className={`brand ${compact ? "compact" : ""}`}><div className="brand-mark"><i /><i /><i /></div><div><b>VietGroup</b><small>RADAR</small></div></div>; }

function Login({ onLogin }: { onLogin: () => void }) {
  const [show, setShow] = useState(false);
  return <main className="login-page">
    <section className="login-story"><Brand /><div className="story-copy"><span className="eyebrow">VIETNAM MARKET INTELLIGENCE</span><h1>從社群訊號，<br />看見越南市場機會。</h1><p>為台越商務團隊打造的社團情報中心。<br />搜尋、分類、翻譯，並即時同步到雲端。</p><div className="feature-row"><div><b>01</b><span>三語搜尋</span></div><div><b>02</b><span>63 省市分類</span></div><div><b>03</b><span>團隊即時協作</span></div></div></div><div className="orb orb-a"/><div className="orb orb-b"/><div className="grid-art" /></section>
    <section className="login-panel"><div className="login-card"><div className="mobile-brand"><Brand /></div><span className="welcome-mark">◇</span><h2>歡迎回來</h2><p>登入您的市場情報工作台</p><form onSubmit={(e) => { e.preventDefault(); onLogin(); }}><label>工作電子信箱<input aria-label="工作電子信箱" type="email" defaultValue="admin@vietgroup.io" required /></label><label><span>密碼 <a href="/forgot-password">忘記密碼？</a></span><div className="password"><input aria-label="密碼" type={show ? "text" : "password"} defaultValue="demo1234" required /><button type="button" onClick={() => setShow(!show)}>{show ? "◉" : "◌"}</button></div></label><label className="remember"><input type="checkbox" defaultChecked /> <span>在這台裝置上記住我</span></label><button className="login-button">進入工作台 <span>→</span></button></form><div className="divider"><span>或</span></div><button className="google" onClick={onLogin}><b>G</b>使用 Google 帳號登入</button><small className="invite">尚未加入團隊？ <a href="/request-access">請聯絡管理員邀請</a></small></div><footer>隱私權政策 · 服務條款 · 系統狀態</footer></section>
  </main>;
}

function Overview({ onNew }: { onNew: () => void }) { return <div className="page-body"><section className="hero"><div><span className="live"><i /> LIVE INTELLIGENCE</span><h2>今天想探索哪個市場？</h2><p>從一組關鍵字開始，交給 VietGroup Radar 幫你找到對的社群。</p></div><button onClick={onNew}>建立任務 <span>↗</span></button></section><div className="stats"><Stat n="12,840" label="已發現社團" delta="+8.2%"/><Stat n="8,392" label="去重後名單" delta="+5.7%"/><Stat n="23" label="執行中任務" delta="3 台裝置"/><Stat n="58" label="已覆蓋省市" delta="92%"/></div><div className="dashboard-grid"><section className="panel activity"><PanelTitle title="任務進度" action="查看全部"/><Task name="胡志明市房地產" status="搜尋中" progress={72} count="721 / 1,000"/><Task name="台灣人在越南商務" status="整理中" progress={46} count="238 / 500"/><Task name="平陽省工業地產" status="已完成" progress={100} count="842 筆"/></section><section className="panel regions"><PanelTitle title="社團地區分布" action="過去 30 天"/><div className="bars">{[["胡志明市",88,"3,421"],["河內市",66,"2,584"],["平陽省",43,"1,672"],["同奈省",31,"1,204"],["峴港市",22,"864"]].map((r) => <div key={r[0] as string}><span>{r[0]}</span><i><b style={{width:`${r[1]}%`}}/></i><em>{r[2]}</em></div>)}</div></section></div></div>; }
function Stat({ n,label,delta }:{n:string,label:string,delta:string}) { return <div className="stat"><small>{label}</small><strong>{n}</strong><span>{delta}</span></div>; }
function PanelTitle({title,action}:{title:string,action:string}) { return <div className="panel-title"><h3>{title}</h3><button>{action} →</button></div>; }
function Task({name,status,progress,count}:{name:string,status:string,progress:number,count:string}) { return <div className="task"><div className="task-top"><div><b>{name}</b><small>{status} · {count}</small></div><strong>{progress}%</strong></div><div className="progress"><i style={{width:`${progress}%`}} /></div></div>; }

function Groups({query,setQuery,filtered}:{query:string;setQuery:(v:string)=>void;filtered:string[][]}) { return <div className="page-body"><div className="toolbar"><div className="search"><span>⌕</span><input placeholder="搜尋社團、地區或類型…" value={query} onChange={(e)=>setQuery(e.target.value)}/></div><button>篩選 ☷</button><button>匯出 CSV ↓</button></div><section className="panel table-panel"><table><thead><tr><th>地區</th><th>社團類型</th><th>社團原名</th><th>中文對照</th><th>成員數</th><th>狀態</th><th /></tr></thead><tbody>{filtered.map((g)=><tr key={g[2]}>{g.map((v,i)=><td key={i}>{i===4?<b>{v}</b>:i===5?<span className="badge">{v}</span>:v}</td>)}<td><button className="dots">⋯</button></td></tr>)}</tbody></table></section></div>; }
function Tasks({onNew}:{onNew:()=>void}) { return <div className="page-body"><div className="section-head"><div><h2>任務中心</h2><p>管理所有 Facebook 社團搜尋與整理進度。</p></div><button className="primary" onClick={onNew}>＋ 新任務</button></div><section className="panel task-list"><Task name="胡志明市房地產" status="Chrome 裝置 YC-01 執行中" progress={72} count="721 / 1,000"/><Task name="台灣人在越南商務" status="正在翻譯與分類" progress={46} count="238 / 500"/><Task name="平陽省工業地產" status="2026/08/13 已完成" progress={100} count="842 筆"/></section></div>; }
function Sheets({onConnect}:{onConnect:()=>void}) { return <div className="page-body"><section className="integration"><div className="sheet-logo">▦</div><div><span className="eyebrow">CLOUD DESTINATION</span><h2>將結果自動整理至 Google 試算表</h2><p>使用每位團隊成員的 Google 授權，建立新檔或更新指定工作表。</p><button className="primary" onClick={onConnect}>連線 Google Drive</button></div></section><div className="settings-grid"><section className="panel"><h3>輸出設定</h3><label>試算表模式<select><option>每個專案建立新檔案</option><option>寫入指定試算表</option></select></label><label>默認資料夾<input defaultValue="VietGroup Radar 匯出" /></label></section><section className="panel checklist"><h3>同步內容</h3>{["社團名稱與中文對照","地區與類型分類","社團網址與可見成員數","搜尋關鍵字與更新日期"].map(x=><label key={x}><input type="checkbox" defaultChecked />{x}</label>)}</section></div></div>; }
function Team(){return <div className="page-body"><div className="section-head"><div><h2>團隊與權限</h2><p>透過邀請制管理使用者。</p></div><button className="primary">＋ 邀請成員</button></div><section className="panel members">{[["YC","Yuan Cheng","admin@vietgroup.io","管理員"],["AL","An Lin","an@vietgroup.io","操作者"],["MT","Minh Trần","minh@vietgroup.io","檢視者"]].map(m=><div key={m[2]}><span>{m[0]}</span><b>{m[1]}<small>{m[2]}</small></b><em>{m[3]}</em><i>已啟用</i></div>)}</section></div>}
function Settings(){return <div className="page-body"><section className="panel settings"><h2>系統偏好</h2><label>預設語言<select><option>繁體中文</option><option>Tiếng Việt</option><option>English</option></select></label><label>搜尋速度<select><option>穩定（建議）</option><option>慢速</option></select></label><label className="switch-row"><span>遇到 Facebook 驗證時自動暫停<small>不會嘗試繞過驗證或安全檢查</small></span><input type="checkbox" defaultChecked /></label></section></div>}

function TaskModal({onClose,onCreate}:{onClose:()=>void;onCreate:()=>void}) { return <div className="modal-backdrop" role="button" tabIndex={0} aria-label="關閉對話框" onClick={(e)=>e.target===e.currentTarget&&onClose()} onKeyDown={(e)=>e.key==="Escape"&&onClose()}><section className="modal" role="dialog" aria-modal="true" aria-labelledby="task-modal-title"><button className="modal-close" onClick={onClose}>×</button><span className="eyebrow">NEW RESEARCH TASK</span><h2 id="task-modal-title">建立搜尋任務</h2><p>輸入主題，系統會產生中、越、英文延伸關鍵字。</p><label>任務名稱<input defaultValue="越南房地產投資社團" /></label><label>搜尋關鍵字<textarea defaultValue={"越南房地產\n越南投資\nbất động sản Việt Nam"}/></label><div className="form-row"><label>地區<select><option>全越南</option><option>胡志明市</option><option>河內市</option><option>峴港市</option></select></label><label>目標筆數<input type="number" defaultValue="1000" /></label></div><label className="remember"><input type="checkbox" defaultChecked /><span>自動同步到 Google 試算表</span></label><div className="modal-actions"><button onClick={onClose}>取消</button><button className="primary" onClick={onCreate}>建立並排程</button></div></section></div>; }
