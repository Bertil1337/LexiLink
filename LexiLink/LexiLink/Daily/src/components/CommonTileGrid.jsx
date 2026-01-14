import React from 'react';
import Tile from './Tile';


// reusable component that displays a grid of tiles., 
const CommonTileGrid = ({
  tiles = [],
  // This function tells us how to decide if a tile is "confirmed."
  isTileConfirmed = () => false,
  // This function tells us what word to display.
  getDisplayWord = (word, category) => word,
  selectedTiles,
  onTileClick
}) => {
  if (!Array.isArray(tiles)) {

    return <p>Error: Invalid tiles data</p>;
  }

  return (
    <div className="game-board">
      {tiles.map(({ word, category }, index) => {
        const confirmed = isTileConfirmed(word, category);
        return (
          <Tile
            key={`${category}-${index}`}
            word={getDisplayWord(word, category)}
            isConfirmed={confirmed}
            isSelected={selectedTiles.includes(word)}
            onClick={confirmed ? undefined : () => onTileClick(word)}
          />
        );
      })}
    </div>
  );
};

export default CommonTileGrid;