import React, { useEffect, useState } from 'react';
import { doc, onSnapshot, updateDoc, setDoc, getDoc, deleteDoc, increment } from 'firebase/firestore';
import { useAuth0 } from '@auth0/auth0-react';
import MultiplayerGameboard from './MultiplayerGameboard.jsx';
import useFetchWords from '../hooks/useFetchWords';
import { db } from '../DbHandler';
import './Gameboard.css';



const Multiplayer = () => {
  const { user, isAuthenticated, isLoading } = useAuth0();
  const [roomId, setRoomId] = useState(localStorage.getItem('roomId') || '');
  const [gameState, setGameState] = useState(null);
  const [isPlayerInGame, setIsPlayerInGame] = useState(false);
  const [playersInRoom, setPlayersInRoom] = useState(0);
  const [inputRoomId, setInputRoomId] = useState('');
  const categories = useFetchWords(); // get words from DB


  //Try to join or create a room 
  // If the room exists, check if it's full, If it's not full, add the player to the room.
  const joinRoom = async () => {
    if (!user || !inputRoomId || !categories || Object.keys(categories).length === 0) {
      alert('Categories are not ready yet. Please try again.');
      return;
    }

    const roomsRef = doc(db, 'Games', `room${inputRoomId}`);
    const roomSnapshot = await getDoc(roomsRef);

    if (!roomSnapshot.exists()) {
      // Create a new room if it doesn't exist.
      await setDoc(roomsRef, {
        roomId: `room${inputRoomId}`,
        players: [{ id: user.sub, name: user.name, categoriesSolved: 0 }],
        confirmedTiles: {},
        isFull: false,
       
        categories,//save the categories to the room
      });
    
      setRoomId(`room${inputRoomId}`);
      localStorage.setItem('roomId', `room${inputRoomId}`);
      setPlayersInRoom(1);
    
    } else {
      // If the room exists, check if it's full.
      const roomData = roomSnapshot.data();
      if (!roomData.isFull && roomData.players.length < 2) {
        await updateDoc(roomsRef, {
          players: [...roomData.players, { id: user.sub, name: user.name, categoriesSolved: 0 }],
          isFull: roomData.players.length + 1 === 2,
        });
        setRoomId(`room${inputRoomId}`);
        localStorage.setItem('roomId', `room${inputRoomId}`);
        setPlayersInRoom(roomData.players.length + 1);
      } else {
        alert('Room is full. Please try another room.');
      }
    }
  };


//onsnapshot to listen for changes in the room document
// If the room is deleted, clear the local state and remove the roomId from localStorage.
  useEffect(() => {
    if (!roomId) return;
    const unsubscribe = onSnapshot(doc(db, 'Games', roomId), (docSnapshot) => {
      if (docSnapshot.exists()) {
        const roomData = docSnapshot.data();
        setGameState(roomData);
        setIsPlayerInGame(roomData.players.some((player) => player.id === user.sub));
        setPlayersInRoom(roomData.players.length);
      } else {
        setGameState(null);
        setPlayersInRoom(0);
        localStorage.removeItem('roomId');
      }
    });

    return () => unsubscribe();
  }, [roomId, user]);


  //Leave the room and delete the room from Firestore.
  const leaveRoom = async () => {
    if (!roomId) return;

    try {
      // Remove the room from Firestore.
      await deleteDoc(doc(db, 'Games', roomId));
      console.log("Room deleted from DB.");

    if (gameState?.gameEnded) {
      const userRef = doc(db, 'Users', user.sub);
      if (gameState?.winner === user.sub) {
        await updateDoc(userRef, {
          "1vs1_wins": increment(1)
        });
        console.log("Winner's 1vs1 wins stat updated.");
      } else {
        await updateDoc(userRef, {
          "multiplayer_losses": increment(1)
        });
        console.log("Player's multiplayer losses updated.");
      }
    }
    } catch (error) {
      console.error("Error deleting room or updating stats:", error);
    } finally {
      // Clear local state.
      setRoomId('');
      localStorage.removeItem('roomId');
      setGameState(null);
      setPlayersInRoom(0);
    }
  };

  if (isLoading) {
    return <p>Loading...</p>;
  }

  if (!isAuthenticated) {
    return <p>You need to log in to access this page.</p>;
  }

  return (
    <div>
      <h1>Multiplayer Game</h1>
      {!gameState ? (
        <>
          <input
            type="text"
            maxLength="4"
            placeholder="Enter Room ID"
            value={inputRoomId}
            onChange={(e) => setInputRoomId(e.target.value.replace(/\D/g, ''))}
            className="room-input"
          />
          <button onClick={joinRoom} className="menu-button">
            Join Room
          </button>
        </>
      ) : !isPlayerInGame ? (
        <>
          <p>Waiting for another player to join...</p>
          <p>Players in Room: {playersInRoom}/2</p>
        </>
      ) : (
        <>
          <MultiplayerGameboard
            categories={categories}
            roomId={roomId}
            playerId={user.sub}
            board={gameState}
            setRoomId={setRoomId}
            setGameState={setGameState}
            setPlayersInRoom={setPlayersInRoom}
          />
        </>
      )}
      {/* Always display the Leavae Room button when in a room, will be jobbigt annars */}
      {roomId && (
        <button onClick={leaveRoom} className="menu-button leave-button">
          Leave Room
        </button>
      )}
    </div>
  );
};

export default Multiplayer;
