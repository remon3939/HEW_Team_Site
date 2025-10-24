import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import ProductSearch from "./ProductSearch.jsx";
import Slideshow from "./Slideshow.jsx";

function App() {
  return (
    <Router>
      <div style={{ padding: 20 }}>
        <h1>商品検索アプリ</h1>
        <Routes>
          <Route path="/" element={<ProductSearch />} />
          <Route path="/detail/:id" element={<Slideshow />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
