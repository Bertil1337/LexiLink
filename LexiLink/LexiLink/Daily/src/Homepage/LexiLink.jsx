import React from 'react';
import { useNavigate } from 'react-router-dom';
import './LexiLink.css';

function LexiLink() {
  const navigate = useNavigate(); // Hook for navigation

  return (
    <div className="home-page">
      <h1>Welcome to LexiLink!</h1>
      <p>
        We are going to do a connection-style game, where the player gets a 4x4 board of different words and has to connect them together depending on the theme.
      </p>
      <p>
        Test your skills, challenge your mind, and see how many connections you can make! Each game is unique, with randomized words and themes to keep you engaged.
      </p>
      <div className="button-container">
        <button className="home-button" onClick={() => navigate('/Singleplayer')}>
          Play Singleplayer
        </button>
        <button className="home-button" onClick={() => navigate('/Multiplayer')}>
          Play Multiplayer
        </button>
      </div>
    </div>
  );
}

export default LexiLink;