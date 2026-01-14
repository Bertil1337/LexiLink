import React from 'react';
import CommonTileGrid from './CommonTileGrid';

const SingleplayerTileGrid = ({ tiles, confirmedTiles, selectedTiles, onTileClick }) => {
  // confirmedTiles is an object keyed by category with an array of words.
  const isTileConfirmed = (word, category) => {
    return confirmedTiles[category]?.includes(word);
  };

  const getDisplayWord = (word, category) => word; // Show the normal word.

  // Filter out tiles that have been confirmed
  const filteredTiles = tiles.filter(({ word, category }) => !isTileConfirmed(word, category));

  return (
    <CommonTileGrid
      tiles={filteredTiles}
      isTileConfirmed={isTileConfirmed}
      getDisplayWord={getDisplayWord}
      selectedTiles={selectedTiles}
      onTileClick={onTileClick}
    />
  );
};

export default SingleplayerTileGrid;