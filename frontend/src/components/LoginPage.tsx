import { useNavigate } from "react-router-dom";
import "./LoginPage.css";

function LoginPage() {
  const navigate = useNavigate();

  return (
    <div className="login-root">
      <div className="login-card">

        {/* ← 左上戻るボタン */}
        <button
          className="back-top-left"
          onClick={() => navigate("/")}
        >
          ← 戻る
        </button>

        <h2 className="login-title">ログイン</h2>

        {/* 残りはそのまま */}
        <div className="login-form">
          <label className="login-label">
            学籍番号
            <input className="login-input" type="text" />
          </label>

          <label className="login-label">
            パスワード
            <input className="login-input" type="password" />
          </label>

          <button className="login-button">ログイン</button>
        </div>

        <button className="login-register-link">新規会員登録</button>
      </div>
    </div>
  );
}

export default LoginPage;
