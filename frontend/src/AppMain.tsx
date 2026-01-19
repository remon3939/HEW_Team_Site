import React, { useState } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useNavigate,
} from "react-router-dom";
import App from "./App";
import LoginPage from "./components/LoginPage";

/**
 * ホーム遷移用ロゴフェード演出
 */
function HomeLogoTransition({ children }: { children: React.ReactNode }) {
  const [show, setShow] = useState(false);
  const navigate = useNavigate();

  // Header などから呼ぶためにグローバルに公開（簡易版）
  (window as any).playHomeLogoTransition = () => {
    setShow(true); // フェードイン

    setTimeout(() => {
      navigate("/"); // ホームへ
    }, 250);

    setTimeout(() => {
      setShow(false); // フェードアウト
    }, 700);
  };

  return (
    <>
      {children}

      {/* 全画面オーバーレイ */}
      <div className={`home-logo-overlay ${show ? "show" : ""}`}>
        <img
          src="/Hew_Logo_longver.PNG"
          alt="logo"
          className="home-logo-img"
        />
      </div>
    </>
  );
}

const AppMain: React.FC = () => {
  return (
    <Router>
      <HomeLogoTransition>
        <Routes>
          {/* ログインページ */}
          <Route path="/login" element={<LoginPage />} />

          {/* メインのフリマアプリ */}
          <Route path="/" element={<App />} />
        </Routes>
      </HomeLogoTransition>
    </Router>
  );
};

export default AppMain;
