import React from 'react';
import { useNavigate } from 'react-router-dom';
import SingleStats from './SingleStats';
import MultiStats from './MultiStats';
import './PlayerStats.css';


// PlayerStats component that displays both single and multiplayer stats

const StatsPage = () => {
  const navigate = useNavigate();

  return (
    <div className="player-stats">
      <h1>Player Stats</h1>
      <div className="stats-section">
        <div className="single-stats">
          <SingleStats />
        </div>
        <div className="multi-stats">
          <MultiStats />
        </div>
      </div>
      <div className="button-container">
        <button className="home-button" onClick={() => navigate('/LeaderBoard')}>
          See Leaderboard
        </button>
      </div>
      
    </div>
  );
};

export default StatsPage;
