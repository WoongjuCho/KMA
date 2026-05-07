"use client";
import { useState, useRef } from "react";

const APPS = [
  { id: "idolchamp", name: "아이돌챔프", color: "#FF3CAC", icon: "🏆" },
  { id: "mywonpick", name: "마이원픽", color: "#F7971E", icon: "⭐" },
  { id: "upick", name: "유픽", color: "#00D2FF", icon: "💎" },
];

const fmt = (n) => (n || 0).toLocaleString("ko-KR");

export default function Home() {
  const [page, setPage] = useState("upload");
  const [uploads, setUploads] = useState({});
  const [previews, setPreviews] = useState({});
  const [analyzing, setAnalyzing] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);
  const [progress, setProgress] = useState({});
  const fileRefs = {
    idolchamp: useRef(),
    mywonpick: useRef(),
    upick: useRef(),
  };

  const handleFile = (appId, file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      setPreviews((p) => ({ ...p, [appId]: e.target.result }));
      setUploads((u) => ({ ...u, [appId]: e.target.result.split(",")[1] }));
    };
    reader.readAsDataURL(file);
  };

  const analyzeImage = async (appId, base64) => {
    const app = APPS.find((a) => a.id === appId);
    setProgress((p) => ({ ...p, [appId]: "분석 중..." }));

    const res = await fetch("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ base64, appName: app.name }),
    });

    const data = await res.json();
    if (data.error) throw new Error(`${app.name}: ${data.error}`);
    setProgress((p) => ({ ...p, [appId]: "완료 ✓" }));
    return data.candidates || [];
  };

  const handleAnalyze = async () => {
    const uploaded = APPS.filter((a) => uploads[a.id]);
    if (uploaded.length === 0) {
      setError("최소 1개 이상의 스크린샷을 업로드해주세요.");
      return;
    }
    setError(null);
    setAnalyzing(true);
    try {
      const allData = {};
      for (const app of uploaded) {
        const candidates = await analyzeImage(app.id, uploads[app.id]);
        allData[app.id] = candidates;
      }

      const merged = {};
      for (const app of APPS) {
        const list = allData[app.id] || [];
        for (const c of list) {
          const key = c.name.trim();
          if (!merged[key]) merged[key] = { name: key, total: 0, breakdown: {} };
          merged[key].breakdown[app.id] = c.votes;
          merged[key].total += c.votes;
        }
      }

      const ranked = Object.values(merged).sort((a, b) => b.total - a.total);
      setResults({ ranked, appData: allData });
      setPage("results");
    } catch (e) {
      setError("분석 오류: " + e.message);
    } finally {
      setAnalyzing(false);
    }
  };

  const resetAll = () => {
    setPage("upload");
    setResults(null);
    setUploads({});
    setPreviews({});
    setProgress({});
    setError(null);
  };

  /* ───── 결과 페이지 ───── */
  if (page === "results" && results) {
    const maxVotes = results.ranked[0]?.total || 1;
    return (
      <div style={styles.wrap}>
        <style>{css}</style>
        <div style={styles.header}>
          <div style={styles.headerBg} />
          <div style={styles.label}>Vote Aggregator</div>
          <h1 style={styles.title}>통합 투표 순위</h1>
          <div style={{ marginTop: 16, display: "flex", justifyContent: "center", gap: 12, flexWrap: "wrap" }}>
            {APPS.map((app) =>
              results.appData[app.id] ? (
                <span key={app.id} style={{ fontSize: 12, background: app.color + "22", border: `1px solid ${app.color}55`, borderRadius: 20, padding: "4px 14px", color: app.color }}>
                  {app.icon} {app.name}
                </span>
              ) : null
            )}
          </div>
        </div>

        <div style={styles.list}>
          {results.ranked.map((item, idx) => {
            const pct = (item.total / maxVotes) * 100;
            const medal = ["👑", "🥈", "🥉"][idx] ?? null;
            return (
              <div key={item.name} className="rank-row" style={{ animationDelay: `${idx * 60}ms`, marginBottom: 14 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 8 }}>
                  <div style={{ width: 44, textAlign: "center" }}>
                    {medal ? (
                      <span className={idx === 0 ? "crown" : ""} style={{ fontSize: idx === 0 ? 26 : 20 }}>{medal}</span>
                    ) : (
                      <span style={{ fontFamily: "'Orbitron',sans-serif", fontSize: 14, color: "#555", fontWeight: 700 }}>{idx + 1}</span>
                    )}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                      <span style={{ fontWeight: 700, fontSize: 16, color: idx < 3 ? "#fff" : "#ccc" }}>{item.name}</span>
                      <span style={{ fontFamily: "'Orbitron',sans-serif", fontSize: 14, fontWeight: 700, color: idx === 0 ? "#FF3CAC" : idx === 1 ? "#C0C0C0" : idx === 2 ? "#F7971E" : "#888" }}>
                        {fmt(item.total)}
                      </span>
                    </div>
                    <div style={{ height: 6, background: "#1a1a2e", borderRadius: 3, overflow: "hidden" }}>
                      <div style={{ height: "100%", width: pct + "%", background: idx === 0 ? "linear-gradient(90deg,#FF3CAC,#F7971E)" : idx === 1 ? "linear-gradient(90deg,#aaa,#ddd)" : idx === 2 ? "linear-gradient(90deg,#F7971E,#ffd700)" : "linear-gradient(90deg,#333,#555)", borderRadius: 3, transition: "width 1s ease" }} />
                    </div>
                    <div style={{ display: "flex", gap: 8, marginTop: 6, flexWrap: "wrap" }}>
                      {APPS.map((app) =>
                        item.breakdown[app.id] !== undefined ? (
                          <span key={app.id} style={{ fontSize: 11, color: app.color + "cc", background: app.color + "11", borderRadius: 4, padding: "2px 8px" }}>
                            {app.name} {fmt(item.breakdown[app.id])}
                          </span>
                        ) : null
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div style={{ textAlign: "center", padding: "0 16px 60px" }}>
          <button onClick={resetAll} style={styles.btn}>← 다시 업로드</button>
        </div>
      </div>
    );
  }

  /* ───── 업로드 페이지 ───── */
  return (
    <div style={styles.wrap}>
      <style>{css}</style>

      <div style={styles.header}>
        <div style={styles.headerBg} />
        <div style={styles.label}>K-POP VOTE AGGREGATOR</div>
        <h1 style={styles.title}>통합 득표수 집계</h1>
        <p style={{ color: "#666", fontSize: 13, marginTop: 10 }}>
          3개 앱의 투표 스크린샷을 업로드하면 AI가 득표수를 자동 분석합니다
        </p>
      </div>

      <div style={styles.grid}>
        {APPS.map((app) => {
          const hasFile = !!previews[app.id];
          return (
            <div key={app.id}>
              <input
                ref={fileRefs[app.id]}
                type="file"
                accept="image/*"
                style={{ display: "none" }}
                onChange={(e) => handleFile(app.id, e.target.files[0])}
              />
              <div style={{ marginBottom: 10, display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontSize: 18 }}>{app.icon}</span>
                <span style={{ fontWeight: 700, fontSize: 15, color: app.color }}>{app.name}</span>
                {progress[app.id] && (
                  <span style={{ fontSize: 11, color: "#888", marginLeft: "auto" }}>{progress[app.id]}</span>
                )}
              </div>
              <div
                className={`upload-zone${hasFile ? " has-file" : ""}`}
                style={{ borderColor: hasFile ? app.color + "88" : undefined }}
                onClick={() => fileRefs[app.id].current.click()}
              >
                {hasFile ? (
                  <div style={{ position: "relative" }}>
                    <img src={previews[app.id]} alt="preview" style={{ width: "100%", borderRadius: 10, display: "block", maxHeight: 220, objectFit: "contain" }} />
                    <div style={{ position: "absolute", top: 8, right: 8, background: app.color, borderRadius: "50%", width: 22, height: 22, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, color: "#fff" }}>✓</div>
                  </div>
                ) : (
                  <div style={{ textAlign: "center", padding: "20px 0" }}>
                    <div style={{ fontSize: 36, marginBottom: 10, opacity: 0.4 }}>📸</div>
                    <div style={{ fontSize: 13, color: "#555" }}>클릭하여 스크린샷 업로드</div>
                    <div style={{ fontSize: 11, color: "#333", marginTop: 4 }}>JPG, PNG 지원</div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {error && (
        <div style={{ maxWidth: 900, margin: "0 auto 20px", padding: "0 16px" }}>
          <div style={{ background: "rgba(255,60,60,0.1)", border: "1px solid rgba(255,60,60,0.3)", borderRadius: 10, padding: "12px 16px", color: "#ff6b6b", fontSize: 13 }}>{error}</div>
        </div>
      )}

      <div style={{ textAlign: "center", padding: "0 16px 60px" }}>
        <button className="analyze-btn" onClick={handleAnalyze} disabled={analyzing} style={{ ...styles.btn, opacity: analyzing ? 0.5 : 1, cursor: analyzing ? "not-allowed" : "pointer", fontSize: 16, padding: "16px 52px" }}>
          {analyzing ? "⏳ AI 분석 중..." : "✨ 득표수 분석 시작"}
        </button>
        <div style={{ marginTop: 12, fontSize: 12, color: "#444" }}>업로드한 앱만 분석 · 미업로드 앱은 0표 처리</div>
      </div>
    </div>
  );
}

/* ───── styles ───── */
const styles = {
  wrap: { minHeight: "100vh", background: "#07080F", fontFamily: "'Noto Sans KR', sans-serif", color: "#fff" },
  header: { textAlign: "center", padding: "52px 24px 36px", position: "relative", overflow: "hidden" },
  headerBg: { position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% -10%, rgba(255,60,172,0.12) 0%, transparent 65%)" },
  label: { fontFamily: "'Orbitron',sans-serif", fontSize: 10, letterSpacing: 5, color: "#FF3CAC", marginBottom: 14, position: "relative" },
  title: { fontFamily: "'Orbitron',sans-serif", fontSize: "clamp(20px,5vw,34px)", fontWeight: 900, background: "linear-gradient(135deg,#FF3CAC 0%,#F7971E 50%,#00D2FF 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", lineHeight: 1.3, margin: 0, position: "relative" },
  grid: { maxWidth: 900, margin: "0 auto", padding: "0 16px 40px", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 20 },
  list: { maxWidth: 720, margin: "0 auto", padding: "32px 16px 40px" },
  btn: { background: "linear-gradient(135deg,#FF3CAC,#784BA0,#2B86C5)", border: "none", borderRadius: 50, padding: "12px 36px", color: "#fff", fontWeight: 700, fontSize: 14, cursor: "pointer", boxShadow: "0 6px 30px rgba(255,60,172,0.45)", fontFamily: "'Noto Sans KR',sans-serif" },
};

const css = `
  * { box-sizing: border-box; margin: 0; padding: 0; }
  .upload-zone { border: 2px dashed #2a2a4a; border-radius: 16px; padding: 24px 16px; cursor: pointer; transition: all 0.25s; background: #0d0e1a; }
  .upload-zone:hover { border-color: #FF3CAC; background: rgba(255,60,172,0.05); }
  .upload-zone.has-file { border-style: solid; }
  .rank-row { animation: fadeUp 0.4s ease both; transition: transform 0.2s; }
  .rank-row:hover { transform: translateX(6px); }
  .crown { animation: shimmer 2s ease-in-out infinite; display:inline-block; }
  @keyframes fadeUp { from { opacity:0; transform:translateY(20px); } to { opacity:1; transform:translateY(0); } }
  @keyframes shimmer { 0%,100%{opacity:1} 50%{opacity:.5} }
  .analyze-btn:not(:disabled):hover { transform: scale(1.02); transition: transform 0.15s; }
`;
