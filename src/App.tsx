import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Header from './components/Header/Header';
import Goods from './components/Main/Goods';
import Item from './components/Main/Item/Item';
import Slideshow from './components/Main/Item/Slideshow';
// import ProductSearch from './components/Main/ProductSearch';


function App() {
  return (
    // <BrowserRouter>
    //   <Header />
    //   <Routes>
    //     <Route path="/" element={<Goods />} />
    //     <Route path="/item/:id" element={<Item />} />
    //   </Routes>
    // </BrowserRouter>

  <Router>
    <Header />
    <Routes>
      {/* <Route path="/" element={<ProductSearch />} /> */}
      <Route path="/goods" element={<Goods />} />
      <Route path="/item/:id" element={<Item />} />
      <Route path="/slideshow" element={<Slideshow />} />
    </Routes>
  </Router> 

  );
};

export default App;
