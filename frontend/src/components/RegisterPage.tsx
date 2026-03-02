import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./LoginPage.css"; // ← デザインはそのまま流用

function RegisterPage() {
    const navigate = useNavigate();

    const [studentId, setStudentId] = useState("");
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");

  // === （通信中フラグ） ===
    const [busy, setBusy] = useState(false);

  // === （仮登録 → Django API で本登録） ===
    const handleRegister = async () => {
    if (!studentId || !username || !password) {
        alert("全部入力してね");
        return;
    }

    setBusy(true);
    try {
        const res = await fetch("http://localhost:8000/api/auth/register/", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          studentId: studentId, // 学籍番号（ログインID）
          username: username,   // 表示名（first_name に保存）
            password: password,
        }),
        });

        const data = await res.json().catch(() => ({}));

        if (!res.ok) {
        throw new Error(data.error || "登録に失敗しました");
        }

        alert("新規登録できた！次はログインしてね");
        navigate("/login");
    } catch (e: any) {
        alert(e.message);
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

        <h1 className="login-title">新規会員登録</h1>

        <div className="login-form">
            <label className="login-label">
            学籍番号
            <input
                className="login-input"
                type="text"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                placeholder="学籍番号"
            />
            </label>

            <label className="login-label">
            ユーザー名
            <input
                className="login-input"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="ユーザー名"
            />
            </label>

            <label className="login-label">
            パスワード
            <input
                className="login-input"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="パスワード"
            />
            </label>

          {/* === （busy対応） === */}
            <button
            className="login-button"
            onClick={handleRegister}
            disabled={busy}
            >
            {busy ? "登録中…" : "登録"}
            </button>
            {}
        </div>

        <button
            className="login-register-link"
            onClick={() => navigate("/login")}
        >
            ログインに戻る
        </button>
        </div>
    </div>
    );
}

export default RegisterPage;