import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import App from "./App";
import LoginPage from "./components/LoginPage";

const AppMain: React.FC = () => {
  return (
    <Router>
      <Routes>
        {/* ログインページ */}
        <Route path="/login" element={<LoginPage />} />

        {/* メインのフリマアプリ */}
        <Route path="/*" element={<App />} />
      </Routes>
    </Router>
  );
};

export default AppMain;
