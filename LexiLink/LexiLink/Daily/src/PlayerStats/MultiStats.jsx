import React, { useEffect, useState } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from '../DbHandler';
import './PlayerStats.css';
import { LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from 'recharts';


//Multiplayer stats component
// This component fetches and displays the multiplayer stats of the user
const MultiStats = () => {
  const { user, isAuthenticated } = useAuth0();
  const [stats, setStats] = useState(null);

  // Fetch stats from Firestore
  useEffect(() => {
    const fetchStats = async () => {
      if (isAuthenticated && user) {
        try {
          const userRef = doc(db, 'Users', user.sub);
          const docSnap = await getDoc(userRef);
          if (docSnap.exists()) {
            setStats(docSnap.data());
          } else {
            console.log('No stats found for this user.');
          }
        } catch (error) {
          console.error('Error fetching multiplayer stats:', error);
        }
      }
    };

    fetchStats();
  }, [isAuthenticated, user]);

  // Extract stats with fallback values
  const oneVsOneWins = stats?.["1vs1_wins"] || 0;
  const oneVsOneLosses = stats?.["1vs1_losses"] || 0;

  const Wins = stats?.Wins || 0;
 
  const multiplayerGames = oneVsOneWins + oneVsOneLosses;
  const multiplayerWinRate =
    multiplayerGames > 0
      ? ((oneVsOneWins / multiplayerGames) * 100).toFixed(2)
      : "0.00";
  
  // Calculate rank score based on wins and losses
  let computedRankScore = oneVsOneWins - oneVsOneLosses;
  if (computedRankScore <= 0) computedRankScore = 1;

//Rank determination based on  rank score
  let rank = 'Unranked';
  if (computedRankScore >= 1 && computedRankScore < 5) rank = 'Bronze';
  else if (computedRankScore >= 5 && computedRankScore < 10) rank = 'Silver';
  else if (computedRankScore >= 10 && computedRankScore < 15) rank = 'Gold';
  else if (computedRankScore >= 15) rank = 'Diamond';


//Sorts the daily wins data by date and maps it to the rechart chart
  const dailyWinsData = stats?.multiplayerDailyWins
  ? Object.entries(stats.multiplayerDailyWins)
      .sort(([a], [b]) => a.localeCompare(b)) // Sort dates
      .map(([date, wins]) => ({ date, wins }))
  : [];

  // Update rank in Firestore if changed
  useEffect(() => {
    const updateRank = async () => {
      if (isAuthenticated && user && stats) {
        try {
          const userRef = doc(db, 'Users', user.sub);

          if (
            stats.multiplayerRank !== rank ||
            stats.multiplayerRankScore !== computedRankScore
          ) {
            await updateDoc(userRef, {
              multiplayerRank: rank,
              multiplayerRankScore: computedRankScore,
            });
            console.log('Updated multiplayer rank & score:', rank, computedRankScore);
          }
        } catch (error) {
          console.error('Error updating multiplayer rank:', error);
        }
      }
    };

    updateRank();
  }, [isAuthenticated, user, rank, computedRankScore, stats]);


  if (!isAuthenticated) {
    return <p>Please log in to view stats.</p>;
  }

  if (!stats) {
    return <p>Loading multiplayer stats...</p>;
  }

  return (
    <div className="player-stats">
      <h2>Multiplayer Stats</h2>
      <p>Games Played: {multiplayerGames}</p>
      <p>1vs1 Wins: {oneVsOneWins}</p>
      <p>1vs1 Losses: {oneVsOneLosses}</p>
      <p>Rank Score: {computedRankScore}</p>
      <p>Rank: {rank}</p>
      <p>Win Rate: {multiplayerWinRate}%</p>
      <h3>Daily Multiplayer Wins</h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={dailyWinsData}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="date" />
        <YAxis allowDecimals={false} />
        <Tooltip />
        <Line type="monotone" dataKey="wins" stroke="#e91e63" strokeWidth={3} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default MultiStats;
