import React, { useEffect, useState } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../DbHandler';
import './LeaderBoard.css';

function LeaderBoard() {
  const [users, setUsers] = useState([]);


  // Fetch users from Firestore and set them in state, to be used for the leaderboard
  // This effect runs once when the component mounts
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, 'Users'));
        const allUsers = [];
        querySnapshot.forEach(docSnap => {
          allUsers.push({ id: docSnap.id, ...docSnap.data() });
        });
        setUsers(allUsers);
      } catch (error) {
        console.error("Error fetching users for leaderboard:", error);
      }
    };

    fetchUsers();
  }, []);


  // Sort users into different containers based on their multiplayer rank
  const bronzeUsers = users
    .filter(user => user.multiplayerRank === 'Bronze')
    .sort((a, b) => (b["1vs1_wins"] || 0) - (a["1vs1_wins"] || 0));
  const silverUsers = users
    .filter(user => user.multiplayerRank === 'Silver')
    .sort((a, b) => (b["1vs1_wins"] || 0) - (a["1vs1_wins"] || 0));
  const goldUsers = users
    .filter(user => user.multiplayerRank === 'Gold')
    .sort((a, b) => (b["1vs1_wins"] || 0) - (a["1vs1_wins"] || 0));
  const diamondUsers = users
    .filter(user => user.multiplayerRank === 'Diamond') 
    .sort((a, b) => (b["1vs1_wins"] || 0) - (a["1vs1_wins"] || 0));


  return (
    <div className="Leaderboard">
      <h1>Leaderboard of the playerbase</h1>
      <div className="stats-section">
      <div className="Leaderboard-section Bronze-stats">
          <h2>Bronze Players</h2>
          {bronzeUsers.length > 0 ? (
            bronzeUsers.map(user => (
              <div key={user.id} className="player">
                <p>{user.UserName || user.name || user.email}</p>
                <p>Rank: {user.multiplayerRank}</p>
                <p>Rank: {user.multiplayerRankScore}</p>
              </div>
            ))
          ) : (
            <p>No Bronze players found.</p>
          )}
        </div>

        <div className="Leaderboard-section Silver-stats">
          <h2>Silver Players</h2>
          {silverUsers.length > 0 ? (
            silverUsers.map(user => (
              <div key={user.id} className="player">
                <p>{user.UserName || user.name || user.email}</p>
                <p>Rank: {user.multiplayerRank}</p>
                <p>Rank: {user.multiplayerRankScore}</p>
              
              </div>
            ))
          ) : (
            <p>No Silver players found.</p>
          )}
        </div>
        <div className="Leaderboard-section Gold-stats">
          <h2>Gold Players</h2>
          {goldUsers.length > 0 ? (
            goldUsers.map(user => (
              <div key={user.id} className="player">
                <p>{user.UserName || user.name || user.email}</p>
                <p>Rank: {user.multiplayerRank}</p>
                <p>Rank: {user.multiplayerRankScore}</p>
               
              </div>
            ))
          ) : (
            <p>No Gold players found.</p>
          )}
        


        </div>

        <div className="Leaderboard-section Diamond-stats">
            <h2>Diamond Players</h2>
            {diamondUsers.length > 0 ? (
                diamondUsers.map(user => (
                <div key={user.id} className="player">
                    <p>{user.UserName || user.name || user.email}</p>
                    <p>Rank: {user.multiplayerRank}</p>
                <p>Rank: {user.multiplayerRankScore}</p>
                    
                </div>
                ))
            ) : (
                <p>No Diamond players found.</p>
            )}

      </div>      
      </div>
    </div>
  );
}

export default LeaderBoard;