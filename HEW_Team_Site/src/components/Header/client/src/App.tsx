import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import ProductSearch from "./ProductSearch.jsx";
import Slideshow from "./Slideshow.jsx";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<ProductSearch />} />
        <Route path="/slideshow" element={<Slideshow />} />
      </Routes>
    </Router>
  );
}

export default App;
