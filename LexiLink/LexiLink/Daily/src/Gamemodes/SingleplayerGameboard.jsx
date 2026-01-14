import React from 'react';

import CategoryBar from '../components/CategoryBar';
import useGameLogic from '../hooks/useGameLogic';
import './Gameboard.css';
import SingleplayerTileGrid from '../components/SingleplayerTileGrid';


//Renders the gameboard for the singelsplayer game mode
const SingleplayerGameboard = ({ categories, onGameEnd, maxTries }) => {
  const {
    selectedTiles,
    confirmedTiles,
    handleTileClick,
    shuffledWords,
    categoryColors,
  } = useGameLogic(categories, maxTries, onGameEnd);

  

  if (!categories || Object.keys(categories).length === 0) {
    return <p>Loading categories...</p>; // Handle loading state
  }
  //Using the categorybar and singleplayertilegrid components to render the gameboard
  return (
    <div>
      <h2>Singleplayer Game</h2>
      <CategoryBar confirmedTiles={confirmedTiles} categoryColors={categoryColors} />
      <SingleplayerTileGrid
        tiles={shuffledWords}
        confirmedTiles={confirmedTiles}
        selectedTiles={selectedTiles}
        onTileClick={handleTileClick}
      />
    </div>
  );
};

export default SingleplayerGameboard;