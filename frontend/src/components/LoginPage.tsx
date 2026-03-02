import { useNavigate } from "react-router-dom";
import { useState } from "react";
import "./LoginPage.css";

// === （Cookie取得：ログアウトと同じ） ===
function getCookie(name: string): string | null {
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop()!.split(";").shift() || null;
  return null;
}

// === （CSRF Cookie発行：POST前に必ず呼ぶ） ===
async function ensureCsrfCookie() {
  await fetch("http://localhost:8000/api/auth/csrf/", {
    method: "GET",
    credentials: "include",
  }).catch(() => {});
}

function LoginPage() {
  const navigate = useNavigate();

  const [studentId, setStudentId] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const onLogin = async () => {
    if (!studentId || !password) return;

    setBusy(true);
    try {
      // === （ログインPOST前にCSRF Cookieを発行） ===
      await ensureCsrfCookie();
      const csrf = getCookie("csrftoken") || "";
      



      // === （CSRFヘッダーを付ける） ===
      const res = await fetch("http://localhost:8000/api/auth/login/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-CSRFToken": csrf,
        },
        credentials: "include",
        body: JSON.stringify({ username: studentId, password }),
      });
      

      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error((data as any)?.error || (data as any)?.detail || "ログイン失敗");

      navigate("/");
    } catch (e: any) {
      alert(e.message || "ログイン失敗");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="login-root">
      <div className="login-card">
        <button className="back-top-left" onClick={() => navigate("/")}>
          ← 戻る
        </button>

        <h2 className="login-title">ログイン</h2>

        <div className="login-form">
          <label className="login-label">
            学籍番号
            <input
              className="login-input"
              type="text"
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
            />
          </label>

          <label className="login-label">
            パスワード
            <input
              className="login-input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>

          <button className="login-button" onClick={onLogin} disabled={busy}>
            {busy ? "ログイン中…" : "ログイン"}
          </button>
        </div>

        <button className="login-register-link" onClick={() => navigate("/register")}>
          新規会員登録
        </button>
      </div>
    </div>
  );
}

export default LoginPage;