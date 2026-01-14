import React, { useState } from 'react';
import SingleplayerGameboard from './SingleplayerGameboard.jsx';
import Popup from '../components/Popup.jsx';
import { doc, getDoc, updateDoc, increment } from 'firebase/firestore';
import { useAuth0 } from '@auth0/auth0-react';
import { db } from '../DbHandler';
import useFetchWords from '../hooks/useFetchWords';
import { format } from 'date-fns';

import { StorageHandler } from '../components/storagehandler.jsx'; // Import the custom hook






const Singleplayer = () => {
  const [showPopup, setShowPopup] = useState(false);
  const [popupMessage, setPopupMessage] = useState('');
  const [gameEnded, setGameEnded] = useState(false);
  const maxTries = 4;
  const { user, isAuthenticated } = useAuth0();
  const categories = useFetchWords();

  //  Check if the date is the same as the last time the game was played
  StorageHandler(() => {
  });

//Handles the end of the game, updating player stats and showing a popup message
const handleGameEnd = async (finalTries) => {
  console.log('handleGameEnd called with finalTries:', finalTries);

  if (gameEnded) {
    console.log('Game already ended, ignoring duplicate handleGameEnd call.');
    return;
  }

  setGameEnded(true);
  //Stats popup message
  const isWin = finalTries < maxTries;
  const today = format(new Date(), 'yyyy-MM-dd');
  const week = format(new Date(), "yyyy-'W'II");
  console.log('Final tries:', finalTries);
  if (isWin) {
    setPopupMessage(`Congratulations! You completed the puzzle!`);
  } else {
    setPopupMessage(`Game Over! You exceeded the maximum tries (${maxTries}).`);
  }

  setShowPopup(true);
  //Database update
  if (isAuthenticated && user) {
    try {
      const userRef = doc(db, 'Users', user.sub);
      const userSnap = await getDoc(userRef);

      if (!userSnap.exists()) {
        console.error('User document not found.');
        return;
      }

      const userData = userSnap.data();
      
      const alreadyPlayedToday = userData?.dailyGamePlayed?.[today];
      const alreadyWonToday = userData?.dailyWins?.[today] >= 1;
      const weeklyWinAlreadyLoggedToday = userData?.weeklyWinsDays?.[today];

      const updates = {};

      //  Weekly win increment, once per day max
      if (isWin && !weeklyWinAlreadyLoggedToday) {
        updates[`weeklyWins.${week}`] = increment(1);
        updates[`weeklyWinsDays.${today}`] = true;
      }

      //  Daily game,  once per day
      if (!alreadyPlayedToday) {
        updates[`dailyGamePlayed.${today}`] = true;
        updates.GamesPlayed = increment(1);
        updates.Wins = isWin ? increment(1) : increment(0);
        updates.Losses = !isWin ? increment(1) : increment(0);
      }

      //Daily win, once per day
      if (isWin && !alreadyWonToday) {
        updates[`dailyWins.${today}`] = 1;
        updates[`dailyWinsTries.${today}`] = finalTries;
      } 
      if (Object.keys(updates).length > 0) {
        await updateDoc(userRef, updates);
       
      } else {
        console.log('No updates needed for the user document.');
      } 

    } catch (error) {
      console.error('Error updating player stats:', error);
    }
  }
};
  

const closePopup = () => {
  setShowPopup(false);
  setGameEnded(false);
};

if (!categories) {
  return <p>Loading categories...</p>;
}



// Check if categories are already stored in localStoragen
// If not, use the fetched categories
// If they are, use the stored categories 
var temp = null;
const storedCategories = localStorage.getItem('Categories');
console.log('storedCategories:', storedCategories);

if (storedCategories != null && Object.keys(storedCategories).length > 2) {

  temp = JSON.parse(storedCategories); // Load categories from localStorage
}else { // Store fetched categories in localStorage
  localStorage.setItem('Categories', JSON.stringify(categories));
}

//Use the singeplayer gameboard component
// and pass the categories and onGameEnd function as props
return (
  <div>
    <SingleplayerGameboard categories={temp ?? categories} onGameEnd={handleGameEnd} maxTries={maxTries} />
    {showPopup && <Popup message={popupMessage} onClose={closePopup} />}
  </div>
);
};

export default Singleplayer;
