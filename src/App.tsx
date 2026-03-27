import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Home } from './pages/Home';
import { BindPair } from './pages/BindPair';
import { Feed } from './pages/Feed';
import { Timeline } from './pages/Timeline';
import './App.css';

function App() {
  return (
    <BrowserRouter>
      <div className="app">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/bind" element={<BindPair />} />
          <Route path="/feed" element={<Feed />} />
          <Route path="/timeline" element={<Timeline />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
