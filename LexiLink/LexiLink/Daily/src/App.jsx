import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import StatsPage from './PlayerStats/PlayerStats';
import Multiplayer from './Gamemodes/Multiplayer';
import Singleplayer from './Gamemodes/Singleplayer';
import LexiLink from './Homepage/LexiLink';
import './App.css';
import LeaderBoard from './LeaderBoard/LeaderBoard';
import MatchHistory from './PlayerStats/MatchHistory';

function App() {
  return (
    <Router>
      <Header title="LexiLink" />
      <Routes>
      <Route path="/LexiLink" element={<LexiLink />} /> {/* Home page */}
        <Route path="/LeaderBoard" element={<LeaderBoard />} />
        <Route path="/LexiLink" element={<LexiLink />} />
        <Route path="/MatchHistory" element={<MatchHistory />} />
        <Route path="/playerstats" element={<StatsPage />} />
        <Route path="/Singleplayer" element={<Singleplayer />} />
        <Route path="/Multiplayer" element={<Multiplayer />} />
        <Route path="/settings" element={<div>Settings page coming soon!</div>} />
      </Routes>
      <Footer />
    </Router>
  );
}

export default App;
