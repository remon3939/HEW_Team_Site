import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./LoginPage.css"; // 見た目を揃える場合

function RegisterPage() {
  const navigate = useNavigate();

  const [studentId, setStudentId] = useState("");
  const [username, setUsername] = useState(""); // ← 追加
  const [password, setPassword] = useState("");

  return (
    <div className="login-root">
      <div className="login-card">
        {/* 左上の戻るボタン（あれば） */}
        <button
          className="back-top-left"
          onClick={() => navigate("/login")}
        >
          ← 戻る
        </button>

        <h2 className="login-title">新規会員登録</h2>

        <div className="login-form">

          {/* ユーザー名（★ここを追加） */}
          <label className="login-label">
            ユーザー名
            <input
              className="login-input"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </label>
          {/* 学籍番号 */}
          <label className="login-label">
            学籍番号
            <input
              className="login-input"
              type="text"
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
            />
          </label>

          

          {/* パスワード */}
          <label className="login-label">
            パスワード
            <input
              className="login-input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>

          <button className="login-button">
            登録
          </button>
        </div>
      </div>
    </div>
  );
}

export default RegisterPage;
