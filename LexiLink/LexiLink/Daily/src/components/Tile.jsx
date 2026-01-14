import React from 'react';

//renders a tile in the grid
//prevents the tile from being clickable when it's confirmed
const Tile = ({ word, isConfirmed, isSelected, onClick }) => {
  return (
    <div 
      className={`tile ${isConfirmed ? 'confirmed' : ''} ${isSelected ? 'selected' : ''}`}
      onClick={onClick}
      style={{ pointerEvents: isConfirmed ? 'none' : 'auto' }}
    >
      {word}
    </div>
  );
};

export default Tile;