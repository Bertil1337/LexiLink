import React from 'react';

// CategoryBar component that displays a list of categories and their  words
const CategoryBar = ({ confirmedTiles, categoryColors = {} }) => {
  return (
    <div className="confirmed-categories">
      {Object.entries(confirmedTiles).map(([category, words]) => (
        <div key={category} className="category-row">
          <div
            className="category-bar"
            style={{ backgroundColor: categoryColors[category] || '#CCCCCC' }} // Default color
          >
            {category}
          </div>
          <div className="category-tiles">
            {words.map((word, index) => (
              <span key={`${category}-${index}`} className="tile">
                {word}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default CategoryBar;