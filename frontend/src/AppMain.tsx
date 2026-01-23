import React, { useState } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useNavigate,
} from "react-router-dom";
import App from "./App";
import LoginPage from "./components/LoginPage";
import ProfilePage from "./components/ProfilePage";


/**
 * ホーム遷移用ロゴフェード演出
 */
function HomeLogoTransition({ children }: { children: React.ReactNode }) {
  const [show, setShow] = useState(false);
  const navigate = useNavigate();

  (window as any).playHomeLogoTransition = () => {
    setShow(true);

    setTimeout(() => {
      navigate("/");
    }, 250);

    setTimeout(() => {
      setShow(false);
    }, 700);
  };

  return (
    <>
      {children}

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
          <Route path="/login" element={<LoginPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/" element={<App />} />
        </Routes>
      </HomeLogoTransition>
    </Router>
  );
};

export default AppMain;
