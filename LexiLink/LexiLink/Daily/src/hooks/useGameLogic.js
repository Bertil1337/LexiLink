

//Custom hook for spel logic in both the gamemodes 
//Provieds state and functions for the tile selection, category conf, and ending the game
//logic
// @param {Object} categories - Dictionary of game categories and their words.
// @param {number} maxTries - Maximum allowed attempts before the game ends.

import { useState, useMemo, useEffect } from 'react';


export const useGameLogic = (categories, maxTries, onGameEnd) => {
  const [selectedTiles, setSelectedTiles] = useState([]); 
  const [confirmedTiles, setConfirmedTiles] = useState(() => {
  const storedConfirmedTiles = localStorage.getItem('confirmedTiles');
    return storedConfirmedTiles ? JSON.parse(storedConfirmedTiles) : {};
  });
  const [tries, setTries] = useState(0);
  const [gameEnded, setGameEnded] = useState(false);




  //Memoize the shuffled words to avoid recalculating on every render
  //creates an array that contains all words with categories and shuffles them
  const shuffledWords = useMemo(() => {
  
    const gameEnded = localStorage.getItem('gameEnded');
    //Check if the game has ended to not shuffle the words again
    if (gameEnded) {
      return [];
    }
    if (!categories || Object.keys(categories).length === 0) {
      return [];
    }
    const allWordsWithCategories = Object.entries(categories).flatMap(([category, words]) =>
      words.map((word) => ({ word, category }))
    );
    const shuffled = allWordsWithCategories.sort(() => Math.random() - 0.5);
    
    return shuffled;
  }, [categories]);

  useEffect(() => {
    localStorage.setItem('confirmedTiles', JSON.stringify(confirmedTiles));
  }, [confirmedTiles]);


  //Assugb new colors to each category
  const categoryColors = useMemo(() => {
    if (!categories || Object.keys(categories).length === 0) {
      return {};
    }
    const colors = ['#FF5733', '#33FF57', '#3357FF', '#F1C40F', '#9B59B6', '#1ABC9C', '#E67E22'];
    const assignedColors = {};
    Object.keys(categories).forEach((category, index) => {
      assignedColors[category] = colors[index % colors.length];
    });
    return assignedColors;
  }, [categories]);



  //Function to toggle tile when user clicks
  const handleTileClick = (word) => { 
    if (selectedTiles.includes(word)) {
      setSelectedTiles(selectedTiles.filter((tile) => tile !== word));
    } else if (selectedTiles.length < 4 && !Object.values(confirmedTiles).flat().includes(word)) {
      const newSelectedTiles = [...selectedTiles, word];
      setSelectedTiles(newSelectedTiles);

      if (newSelectedTiles.length === 4) {
        checkCategory(newSelectedTiles);
      }
    }
  };



  //Checks if the selected tiles match any category, If they do, add them to the confirmed tiles
  const checkCategory = (tiles) => {
    if (gameEnded){
      return;
    }  
    const matchingCategory = Object.entries(categories || {}).find(([category, words]) =>
      tiles.every((tile) => words.includes(tile))
    );

    if (matchingCategory && tiles.length === 4) {
      const [category] = matchingCategory;

      setConfirmedTiles((prev) => {
        const updatedConfirmedTiles = {
          ...prev,
          [category]: [...(prev[category] || []), ...tiles],
        };
        // Check if all categories are confirmed after the update
        const allCategoriesConfirmed =
          Object.keys(updatedConfirmedTiles).length === Object.keys(categories).length;

        if (allCategoriesConfirmed) {  
          setGameEnded(true);
          localStorage.setItem('gameEnded', JSON.stringify(true));
          console.log('Game ended with a win');
          console.log('You needed ', tries, 'tries to win');
          onGameEnd(tries); // Notify parent of win
        }

        return updatedConfirmedTiles;
      });
    
      setSelectedTiles([]);
    } else {
      const newTries = tries + 1;

      if (newTries >= maxTries) {
        if (!gameEnded) {
          setGameEnded(true);
          localStorage.setItem('gameEnded', JSON.stringify(true));
          console.log('Game ended with a loss');

          const remainingCategories = Object.entries(categories || {}).reduce((acc, [category, words]) => {
            if (!confirmedTiles[category]) {
              acc[category] = words;
            }
            return acc;
          }, {});

          setConfirmedTiles((prev) => ({
            ...prev,
            ...remainingCategories,
          }));
          localStorage.setItem('confirmedTiles', JSON.stringify(confirmedTiles));
          onGameEnd(newTries); // Notify parent of loss
        }
      }

      setTries(newTries);
      setSelectedTiles([]);
    }
  };

  return { selectedTiles, confirmedTiles, handleTileClick, shuffledWords, categoryColors };
};

export default useGameLogic;