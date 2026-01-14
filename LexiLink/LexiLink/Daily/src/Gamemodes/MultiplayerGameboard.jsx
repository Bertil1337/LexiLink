import React, { useState, useMemo, useEffect  } from 'react';
import { useNavigate } from 'react-router-dom';
import { doc, updateDoc, deleteDoc, increment, setDoc } from 'firebase/firestore';
import { db } from '../DbHandler';
import './Gameboard.css';
import MultiplayerTileGrid from '../components/MultiplayerTileGrid';
import { useAuth0 } from '@auth0/auth0-react';
import { getDoc } from 'firebase/firestore';
import { format } from 'date-fns';
import { Timestamp } from 'firebase/firestore';

const MultiplayerGameboard = ({ roomId, playerId, board, setRoomId, setGameState, setPlayersInRoom }) => {

  
  const { user: authUser, isAuthenticated, isLoading } = useAuth0();const [selectedTiles, setSelectedTiles] = useState([]);
  const navigate = useNavigate();
 

//shufle the array of tiles  
  const shuffleArray = (array) => {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  };

  // Shuffle the tiles if they haven't been shuffled yet. This is done only once when the game starts.
  // The shuffle is stored in the database to persist across sessions.
  useEffect(() => {
    const setupShuffleIfNeeded = async () => {
        if (!board?.tileLayout && board?.categories) {
            const allTiles = Object.entries(board.categories).flatMap(([category, words]) =>
                words.map((word) => ({ word, category }))
            );
            const shuffledTiles = shuffleArray(allTiles);  
            try {
                await updateDoc(doc(db, 'Games', roomId), {
                    tileLayout: shuffledTiles,
                });
            } catch (error) {
                console.error("Error updating tile layout:", error);
            }
        } else {
            console.log("Shuffle already exist");
        }
    };

    setupShuffleIfNeeded();
}, [board?.tileLayout, board?.categories, roomId]);

  
//Selects or deselects a tile when clicked
//when 4 tiles selctd -> check if they belong to the same categor
//if they do mathc update DB
  const handleTileClick = async (word) => {
    console.log(`Tile clicked: ${word}`);
    if (!board || !roomId || !playerId) {

      return;
    }
   if (selectedTiles.includes(word)) {
      // If the tile is already selected, deselect it.
      setSelectedTiles(selectedTiles.filter(tile => tile !== word));
      return;
    }
    const newSelection = [...selectedTiles, word];
    setSelectedTiles(newSelection);

    // Assume each category has 4 words.
    if (newSelection.length === 4) {
      const matchingCategory = Object.entries(board.categories).find(([category, words]) =>
        newSelection.every(tile => words.includes(tile))
      );
      if (matchingCategory) {
        const matchingCategoryName = matchingCategory[0];

        // Prevent awarding points if category already completed.
        if (board?.confirmedTiles?.[playerId]?.includes(matchingCategory[0])) {

          setSelectedTiles([]);
          return;
        }

        // Update player's completed category count.
        const playerIndex = board.players.findIndex(p => p.id === playerId);
        if (playerIndex === -1) {

          setSelectedTiles([]);
          return;
        }
        const currentCount = board.players[playerIndex].categoriesSolved || 0;
        const newCount = currentCount + 1;
        const updatedPlayers = board.players.map((player, index) =>
          index === playerIndex ? { ...player, categoriesSolved: newCount } : player
        );

        // Update confirmedTiles for the current player.
        const updatedConfirmedTiles = {
          ...board.confirmedTiles,
          [playerId]: [
            ...(board.confirmedTiles ? (board.confirmedTiles[playerId] || []) : []),
            matchingCategory[0]
          ]
        };
        
      const movedTiles = board.tileLayout.filter(tile => tile.category === matchingCategoryName);
      const otherTiles = board.tileLayout.filter(tile => tile.category !== matchingCategoryName);
      const newTileLayout = [...movedTiles, ...otherTiles];


      try {
        // Update the players array and confirmedTiles in the game document.
        await updateDoc(doc(db, 'Games', roomId), {
          players: updatedPlayers,
          confirmedTiles: updatedConfirmedTiles,
          tileLayout: newTileLayout, 
        });
        console.log(`Category completed! Updated count: ${newCount}`);

        const totalCategories = Object.keys(board.categories).length;
        if (newCount === totalCategories) {
          // Game over: update the DB with winner info.
          await updateDoc(doc(db, 'Games', roomId), {
            winner: playerId,
            gameEnded: true,
          });
        }
      } catch (error) {

      }
      } else {

      }
      // Clear selection regardless of match.
      setSelectedTiles([]);
    }
  };
  const today = format(new Date(), 'yyyy-MM-dd');
  const now = Timestamp.now();//Matchhistyory



  //Function to leave the room and update player stats
  //winner chosen by the game logic, 4 completed categories in DB
  //loser is the other player

  const leaveRoom = async () => {
    if (!roomId) return;

    if (!isAuthenticated || !authUser || !authUser.sub) {
      console.error("User is undefined or authUser.sub is missing.", authUser);
      return;
    }
  
    try {
      const gameRef = doc(db, 'Games', roomId);
      const gameSnap = await getDoc(gameRef);
      const gameData = gameSnap.data();
  
      if (!gameData?.gameEnded) {
        // Game not over yet, just leave
        localStorage.removeItem('roomId');
        setRoomId(null);
        setGameState(null);
        setPlayersInRoom(0);
        return;
      }
  
      const winnerId = gameData.winner;
      const winner = gameData.players.find(p => p.id === winnerId); 
      const loser = gameData.players.find(p => p.id !== winnerId); 
      const loserId = loser?.id;
      const loserName = loser?.name || "";

      const winnerCategories = winner?.categoriesSolved || 0;
      const loserCategories = loser?.categoriesSolved || 0;
    
      if (authUser.sub === winnerId) {
        // Update winner's data
        const winnerRef = doc(db, 'Users', winnerId);
        const winnerSnap = await getDoc(winnerRef);
        const winnerData = winnerSnap.data();
  
        const winnerMatch = {
          opponentId: loserId,
          opponentName: loserName,
          result: 'win',
          date: now,
          categoriesSolved: winnerCategories,
          opponentCategoriesSolved: loserCategories,
        };

        if (winnerSnap.exists()) {

          await setDoc(winnerRef, {
            "1vs1_wins": increment(1),
            UserName: authUser.name || "",
            lastUpdated: now,
            multiplayerDailyWins: {
              [today]: (parseInt(winnerData?.multiplayerDailyWins?.[today]) || 0) + 1,
            },
            matchHistory: [...(winnerData?.matchHistory || []), winnerMatch],
          }, { merge: true }); // Merge to avoid overwriting existing data
        } 
         
        if (loserId) {
          const loserRef = doc(db, 'Users', loserId);
          const loserSnap = await getDoc(loserRef);
          const loserData = loserSnap.exists() ? loserSnap.data() : {};
  
          const loserMatch = {
            opponentId: winnerId,
            opponentName: authUser.name || "",
            result: 'loss',
            date: now,
            categoriesSolved: loserCategories,
            opponentCategoriesSolved: winnerCategories,
          };
  
          await setDoc(loserRef, {
            "1vs1_losses": increment(1),
            UserName: loserName,
            matchHistory: [...(loserData?.matchHistory || []), loserMatch],
          }, { merge: true }); // Merge to avoid overwriting existing data
        }
  
        // Only delete the game if you're the winner
        await updateDoc(gameRef, {
          roomId: null,
          gameState: null,
          playersInRoom: 0,
        });
  
        await deleteDoc(gameRef);
      }
  
    } catch (error) {
      console.error("Error in leaveRoom:", error);
    } finally {
      localStorage.removeItem('roomId');
      setRoomId(null);
      setGameState(null);
      setPlayersInRoom(0);
    }
  };


  
// Get the tiles from the board and shuffle them
// If the game is over, show the completed categories first.
// Otherwise, show the remaining categories., visuale for the completed categories
  const tiles = useMemo(() => {
    if (!board?.tileLayout) return [];

    const completedCats = board?.confirmedTiles?.[playerId] || [];
    const completedTiles = board.tileLayout.filter(tile => completedCats.includes(tile.category));
    const remainingTiles = board.tileLayout.filter(tile => !completedCats.includes(tile.category));

    return [...completedTiles, ...remainingTiles];
}, [board?.tileLayout, board?.confirmedTiles?.[playerId]]);


  // Get opponent from players array.
  const opponent = board?.players?.find((player) => player.id !== playerId);

  if (!board.categories || Object.keys(board.categories).length === 0) {
    return <p>Loading categories...</p>;
  }

  // If the game ended, show a modal pop-up for both players.
  if (board?.gameEnded) {
    return (
      <div className="gameover-modal">
        <div className="modal-content">
          <h3>Game Over! {board.winner} wins!</h3>
          <button className="menu-button" onClick={() => { leaveRoom(); navigate('/Lexilink'); }}>
            Return to Home!
          </button>
        </div>
      </div>
    );
  }
  //Use MultiplayerTileGrid to show the tiles
  //If the game is over, show the completed categories first.
  //Otherwise, show the remaining categories.
  return (
    <div>
      <h2>Multiplayer Game</h2>
      { }
      {opponent && (
        <div className="opponent-progress">
          <p>Opponent ({opponent.name}):</p>
          <div className="progress-circles">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className={`progress-circle ${index < opponent.categoriesSolved ? 'completed' : ''
                  }`}
              ></div>
            ))}
          </div>
        </div>
      )}
      <MultiplayerTileGrid
        tiles={tiles}
        
        completedCategories={board?.confirmedTiles?.[playerId] || []}
        selectedTiles={selectedTiles}
        onTileClick={handleTileClick}

      />
    </div>
  );
};

export default MultiplayerGameboard;
