import React from "react";
import { Routes, Route } from "react-router-dom";

import App from "./App";
import LoginPage from "./components/LoginPage";
import RegisterPage from "./components/RegisterPage";

const AppMain: React.FC = () => {
  return (
    <Routes>
      {/* ログイン */}
      <Route path="/login" element={<LoginPage />} />

      {/* 新規登録 */}
      <Route path="/register" element={<RegisterPage />} />

      {/* ここが重要：/goods や /code も全部 App に入れる */}
      {/* 変更前: path="/" だと /goods が一致しなくて真っ白になる */}
      <Route path="/*" element={<App />} />
    </Routes>
  );
};

export default AppMain;