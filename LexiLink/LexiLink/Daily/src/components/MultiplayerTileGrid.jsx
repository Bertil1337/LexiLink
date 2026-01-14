import React from 'react';
import CommonTileGrid from './CommonTileGrid';

const MultiplayerTileGrid = ({ tiles, completedCategories = [], selectedTiles, onTileClick }) => {
  // In multiplayer, completedCategories is an array of category names.
  const isTileConfirmed = (word, category) => {
    return completedCategories.includes(category);
  };

  const getDisplayWord = (word, category) => {
    // If a category is completed, show the category name.
    return completedCategories.includes(category) ? category : word;
  };

  return (
    <CommonTileGrid
      tiles={tiles}
      isTileConfirmed={isTileConfirmed}
      getDisplayWord={getDisplayWord}
      selectedTiles={selectedTiles}
      onTileClick={onTileClick}
    />
  );
};

export default MultiplayerTileGrid;