import { useNavigate } from "react-router-dom";
import "./LoginPage.css";

function LoginPage() {
  const navigate = useNavigate();

  // ホームへ戻る（フェード演出があればそれを使う）
  const goHomeWithFade = () => {
    const play = (window as any).playHomeLogoTransition;

    if (typeof play === "function") {
      play(); // AppMain.tsx の全画面ロゴフェード → / に遷移
    } else {
      // 保険：演出が無い場合は通常遷移
      navigate("/");
    }
  };

  return (
    <div className="login-root">
      <div className="login-card">
        {/* 左上戻るボタン（フェード付き） */}
        <button className="back-top-left" onClick={goHomeWithFade}>
          ← 戻る
        </button>

        <h2 className="login-title">ログイン</h2>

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
