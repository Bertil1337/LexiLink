import React from 'react';
import './LexiLink.css'; // Optional: Add styles for the home page

function LexiLink() {
  return (
    <div className="home-page">
      <h1>Welcome to LexiLink!</h1>
      <p>
        We are going to do a connection-style game, where the player gets a 4x4 board of different words and has to connect them together depending on the theme.
      </p>
      <p>
        Test your skills, challenge your mind, and see how many connections you can make! Each game is unique, with randomized words and themes to keep you engaged.
      </p>
      <p>
        Ready to play? Head over to the <a href="/Singleplayer">Singleplayer</a> mode or challenge your friends in <a href="/Multiplayer">Multiplayer</a> mode!
      </p>
    </div>
  );
}

export default LexiLink;