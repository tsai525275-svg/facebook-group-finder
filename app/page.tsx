"use client";
import { useEffect, useMemo, useState } from "react";
import { downloadXlsx } from "./xlsx";
type Group = {
  id: number;
  region: string;
  category: string;
  originalName: string;
  chineseName?: string;
  memberCount?: number;
  visibility?: string;
  activity?: string;
  facebookUrl: string;
  sourceKeyword?: string;
};
type User = { username: string; role: string };
const api = async (path: string, init?: RequestInit) => {
  const r = await fetch(path, {
    ...init,
    headers: { "content-type": "application/json", ...(init?.headers || {}) },
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw Error(j.error || "操作失敗");
  return j;
};
type ExtensionResponse = { ok?: boolean; error?: string; version?: string; status?: string; results?: unknown[] };
function extension(type: string, payload?: unknown) {
  return new Promise<ExtensionResponse>((resolve, reject) => {
    const requestId = crypto.randomUUID(),
      timer = setTimeout(
        () => reject(Error("Chrome 擴充功能未回應，請重新載入擴充功能與本頁")),
        5000,
      );
    const h = (e: MessageEvent) => {
      if (
        e.data?.source === "vietgroup-extension" &&
        e.data.requestId === requestId
      ) {
        clearTimeout(timer);
        window.removeEventListener("message", h);
        if (e.data.response?.ok) resolve(e.data.response);
        else reject(Error(e.data.response?.error || "擴充功能拒絕命令"));
      }
    };
    window.addEventListener("message", h);
    window.postMessage(
      { source: "vietgroup-site", type, payload, requestId },
      "*",
    );
  });
}
export default function Home() {
  const [user, setUser] = useState<User | null>(null),
    [loading, setLoading] = useState(true);
  useEffect(() => {
    api("/api/auth")
      .then((x) => setUser(x.user))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);
  if (loading) return <main className="center">載入中…</main>;
  if (!user) return <Login onDone={setUser} />;
  return (
    <Dashboard
      user={user}
      onOut={async () => {
        await api("/api/auth", { method: "DELETE" });
        location.reload();
      }}
    />
  );
}
function Login({ onDone }: { onDone: (u: User) => void }) {
  const [username, setU] = useState(""),
    [password, setP] = useState(""),
    [error, setE] = useState("");
  return (
    <main className="login">
      <section>
        <div className="logo">◎</div>
        <h1>社團雷達</h1>
        <p>Facebook 社團名單自動整理系統</p>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setE("");
            try {
              await api("/api/auth", {
                method: "POST",
                body: JSON.stringify({ username, password }),
              });
              const x = await api("/api/auth");
              onDone(x.user);
            } catch (x) {
              setE((x as Error).message);
            }
          }}
        >
          <label>
            帳號
            <input
              value={username}
              onChange={(e) => setU(e.target.value)}
              autoComplete="username"
            />
          </label>
          <label>
            密碼
            <input
              type="password"
              value={password}
              onChange={(e) => setP(e.target.value)}
              autoComplete="current-password"
            />
          </label>
          {error && <div className="error">{error}</div>}
          <button>登入系統 →</button>
        </form>
      </section>
    </main>
  );
}
function Dashboard({ user, onOut }: { user: User; onOut: () => void }) {
  const [groups, setGroups] = useState<Group[]>([]),
    [status, setStatus] = useState("正在檢查搜尋助手…"),
    [note, setNote] = useState(""),
    [tab, setTab] = useState("search");
  const refresh = () => api("/api/groups").then((x) => setGroups(x.groups));
  useEffect(() => {
    refresh();
    extension("PING")
      .then((x) => setStatus(`搜尋助手已連線 · v${x.version}`))
      .catch((e) => setStatus(e.message));
    const receiveResults = async (event: MessageEvent) => {
      if (
        event.data?.source !== "vietgroup-extension" ||
        event.data?.event !== "RESULTS"
      )
        return;
      try {
        const payload = event.data.payload;
        const result = await api("/api/groups", {
          method: "POST",
          body: JSON.stringify({
            taskId: payload.taskId,
            items: payload.items,
          }),
        });
        setNote(`搜尋完成，已接收 ${result.accepted} 筆結果`);
        await refresh();
        setTab("groups");
      } catch (error) {
        setNote(`結果儲存失敗：${(error as Error).message}`);
      }
    };
    window.addEventListener("message", receiveResults);
    return () => window.removeEventListener("message", receiveResults);
  }, []);
  return (
    <main className="shell">
      <aside>
        <div className="wordmark">
          <b>GROUP RADAR</b>
          <span>社團雷達</span>
        </div>
        <nav>
          <button
            className={tab === "search" ? "active" : ""}
            onClick={() => setTab("search")}
          >
            搜尋任務
          </button>
          <button
            className={tab === "groups" ? "active" : ""}
            onClick={() => setTab("groups")}
          >
            社團名單 <i>{groups.length}</i>
          </button>
          {user.role === "admin" && <button className={tab === "admin" ? "active" : ""} onClick={() => setTab("admin")}>客戶管理</button>}
          <button onClick={() => setTab("guide")}>使用說明</button>
        </nav>
        <div className="aside-status">
          <i />
          {status}
        </div>
      </aside>
      <section className="main">
        <header>
          <div>
            <small>VIETNAM COMMUNITY INTELLIGENCE</small>
            <h1>{tab === "groups" ? "社團名單" : "市場搜尋工作台"}</h1>
          </div>
          <div>
            <span>
              {user.username} · {user.role}
            </span>
            <button onClick={onOut}>登出</button>
          </div>
        </header>
        {tab === "search" && (
          <Search
            onStatus={setNote}
            onDone={() => {
              refresh();
              setTab("groups");
            }}
          />
        )}
        {tab === "groups" && <GroupTable data={groups} />}{" "}
        {tab === "guide" && <Guide />}
        {tab === "admin" && <Admin />}
        {note && <div className="notice">{note}</div>}
      </section>
    </main>
  );
}
function Search({
  onStatus,
  onDone,
}: {
  onStatus: (s: string) => void;
  onDone: () => void;
}) {
  const [name, setName] = useState("越南房地產社團"),
    [keywords, setKeywords] = useState(
      "越南 房地產\n台灣人在越南\nbất động sản Việt Nam",
    ),
    [target, setTarget] = useState(100),
    [busy, setBusy] = useState(false);
  async function start() {
    setBusy(true);
    try {
      const x = await api("/api/tasks", {
        method: "POST",
        body: JSON.stringify({ name, keywords, targetCount: target }),
      });
      await extension("START", {
        taskId: x.task.id,
        terms: x.terms,
        target,
        endpoint: location.origin,
      });
      onStatus(
        `已確認啟動：共 ${x.terms.length} 組中、越、英文搜尋詞。Facebook 搜尋頁將自動開啟並開始跑第一組。`,
      );
      const timer = setInterval(async () => {
        try {
          await extension("PING");
          await (async () => {
            const s = await new Promise<ExtensionResponse | null>((resolve) => chromeProbe(resolve));
            if (s?.status === "done") {
              clearInterval(timer);
              if (s.results?.length) {
                await api("/api/groups", { method: "POST", body: JSON.stringify({ taskId: x.task.id, items: s.results }) });
              }
              onStatus(`完成，共找到 ${s.results?.length || 0} 個不重複社團，已整理成名單。`);
              onDone();
              setBusy(false);
            } else if (s?.status === "error") {
              clearInterval(timer);
              onStatus(`搜尋失敗：${s.error || "擴充功能發生錯誤"}`);
              setBusy(false);
            } else if (s?.status === "running") {
              onStatus(`搜尋中：第 ${(s.index || 0) + 1}/${s.terms?.length || 0} 組，已找到 ${s.results?.length || 0} 個不重複社團`);
            }
          })();
        } catch (error) {
          onStatus((error as Error).message);
        }
      }, 3000);
    } catch (e) {
      onStatus((e as Error).message);
      setBusy(false);
    }
  }
  function chromeProbe(resolve: (x: ExtensionResponse | null) => void) {
    const id = crypto.randomUUID(),
      h = (e: MessageEvent) => {
        if (
          e.data?.source === "vietgroup-extension" &&
          e.data.requestId === id
        ) {
          window.removeEventListener("message", h);
          resolve(e.data.response);
        }
      };
    window.addEventListener("message", h);
    window.postMessage(
      { source: "vietgroup-site", type: "STATUS", requestId: id },
      "*",
    );
    setTimeout(() => resolve(null), 1500);
  }
  return (
    <div className="page">
      <section className="search-card">
        <div className="card-head">
          <span>01</span>
          <div>
            <h2>建立搜尋任務</h2>
            <p>輸入中文也可以，系統會自動加入越文、英文、省市與相似搜尋詞。</p>
          </div>
        </div>
        <label>
          任務名稱
          <input value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <label>
          搜尋關鍵字 <small>每行一組</small>
          <textarea
            value={keywords}
            onChange={(e) => setKeywords(e.target.value)}
          />
        </label>
        <div className="row">
          <label>
            目標筆數
            <select
              value={target}
              onChange={(e) => setTarget(Number(e.target.value))}
            >
              {[50, 100, 300, 500, 1000].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
          <div className="security">
            <b>在你的 Chrome 執行</b>
            <span>不傳送 Facebook 密碼或 Cookie</span>
          </div>
        </div>
        <button className="launch" disabled={busy} onClick={start}>
          {busy ? "任務已送出，搜尋執行中…" : "開始搜尋 →"}
        </button>
      </section>
      <section className="features">
        <div>
          <b>三語擴展</b>
          <span>中文、越文、英文與省市組合</span>
        </div>
        <div>
          <b>網址去重</b>
          <span>同一社團只保留一筆</span>
        </div>
        <div>
          <b>結構化輸出</b>
          <span>成員數、隱私、活躍度與來源詞</span>
        </div>
      </section>
    </div>
  );
}
function GroupTable({ data }: { data: Group[] }) {
  const [q, setQ] = useState("");
  const rows = useMemo(
    () =>
      data.filter((x) =>
        JSON.stringify(x).toLowerCase().includes(q.toLowerCase()),
      ),
    [data, q],
  );
  const excel = () => {
    const h = [
      "地區",
      "類型",
      "社團原名",
      "中文對照",
      "成員數",
      "公開/私密",
      "貼文活躍度",
      "社團網址",
      "來源搜尋詞",
    ];
    downloadXlsx([h, ...rows.map((x) => [
              x.region,
              x.category,
              x.originalName,
              x.chineseName,
              x.memberCount,
              x.visibility,
              x.activity,
              x.facebookUrl,
              x.sourceKeyword,
            ])], "Facebook社團名單.xlsx");
  };
  return (
    <div className="page">
      <div className="tools">
        <input
          placeholder="搜尋名稱、地區或類型"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <button onClick={excel}>下載 Excel (.xlsx)</button>
      </div>
      <section className="table">
        <table>
          <thead>
            <tr>
              {[
                "地區",
                "類型",
                "社團原名",
                "中文對照",
                "成員數",
                "隱私",
                "活躍度",
                "網址",
              ].map((x) => (
                <th key={x}>{x}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((x) => (
              <tr key={x.id}>
                <td>{x.region}</td>
                <td>{x.category}</td>
                <td>
                  <b>{x.originalName}</b>
                </td>
                <td>{x.chineseName || "—"}</td>
                <td>{x.memberCount?.toLocaleString() || "—"}</td>
                <td>{x.visibility || "—"}</td>
                <td>{x.activity || "—"}</td>
                <td>
                  <a href={x.facebookUrl} target="_blank" rel="noreferrer">
                    開啟
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && (
          <div className="empty">
            尚無資料。建立搜尋任務後，結果會出現在這裡。
          </div>
        )}
      </section>
    </div>
  );
}
type Customer={id:string;username:string;role:string;enabled:boolean};
function Admin(){const[list,setList]=useState<Customer[]>([]),[username,setUsername]=useState(""),[password,setPassword]=useState(""),[message,setMessage]=useState("");const load=()=>api("/api/customers").then(x=>setList(x.customers));useEffect(()=>{load()},[]);async function add(){try{await api("/api/customers",{method:"POST",body:JSON.stringify({username,password})});setUsername("");setPassword("");setMessage("客戶帳號已建立");load()}catch(e){setMessage((e as Error).message)}}async function change(c:Customer,kind:"toggle"|"password"){const p=kind==="password"?prompt(`請輸入 ${c.username} 的新密碼`):null;if(kind==="password"&&!p)return;await api("/api/customers",{method:"PATCH",body:JSON.stringify({id:c.id,...(kind==="password"?{password:p}:{enabled:!c.enabled})})});setMessage("帳號已更新");load()}return <div className="page"><section className="search-card"><h2>客戶帳號管理</h2><p>新增帳號後立即生效，客戶資料彼此隔離。</p><div className="row"><label>客戶帳號<input value={username} onChange={e=>setUsername(e.target.value)}/></label><label>初始密碼<input type="password" value={password} onChange={e=>setPassword(e.target.value)}/></label></div><button className="launch" onClick={add}>新增客戶帳號</button>{message&&<p>{message}</p>}</section><section className="table" style={{marginTop:18}}><table><thead><tr><th>帳號</th><th>角色</th><th>狀態</th><th>操作</th></tr></thead><tbody>{list.map(c=><tr key={c.id}><td><b>{c.username}</b></td><td>{c.role}</td><td>{c.enabled?"啟用":"停用"}</td><td><button onClick={()=>change(c,"password")}>重設密碼</button> <button onClick={()=>change(c,"toggle")}>{c.enabled?"停用":"啟用"}</button></td></tr>)}</tbody></table></section></div>}
function Guide() {
  return (
    <div className="page">
      <section className="search-card">
        <h2>使用方式</h2>
        <ol>
          <li>先安裝並重新載入「社團雷達搜尋助手」Chrome 擴充功能。</li>
          <li>用同一個 Chrome 登入 Facebook，確認可以手動搜尋社團。</li>
          <li>輸入關鍵字與目標筆數，按「開始搜尋」。</li>
          <li>搜尋期間不要關閉 Chrome；可以切換其他分頁，但不要關閉目前的瀏覽器視窗。</li>
          <li>完成後到「社團名單」下載 Excel 檔。</li>
        </ol>
        <p>
          擴充功能下載：
          <a href="/社團雷達搜尋助手-v2.0.0.zip" download>
            下載 Chrome 擴充功能 ZIP
          </a>
        </p>
        <p>
          系統只整理你當下可見的搜尋結果；不會繞過 Facebook
          登入、安全驗證或存取限制。
        </p>
      </section>
    </div>
  );
}
