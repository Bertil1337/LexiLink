import React, { useEffect, useState } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../DbHandler';
import './PlayerStats.css';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';


//Singleplayer stats component
// This component fetches and displays the singleplayer stats of the user

const SingleStats = () => {
  const { user, isAuthenticated } = useAuth0();
  const [stats, setStats] = useState(null);
  //Hook that gets the stats from the DB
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
          console.error('Error fetching singleplayer stats:', error);
        }
      }
    };

    fetchStats();
  }, [isAuthenticated, user]);

  if (!isAuthenticated) return <p>Please log in to view stats.</p>;
  if (!stats) return <p>Loading singleplayer stats...</p>;
  const { GamesPlayed = 0, Wins = 0, Losses = 0, dailyWins = {}, weeklyWins = {} } = stats;
 

  //calculate the win rate and average daily wins
  const winRate = GamesPlayed > 0 ? ((Wins / GamesPlayed) * 100).toFixed(2) : 0;
  const totalDailyWins = Object.values(dailyWins).reduce((sum, wins) => sum + wins, 0);
  const daysPlayed = Object.keys(dailyWins).length;
  const averageDailyWins = daysPlayed > 0 ? (totalDailyWins / daysPlayed).toFixed(2) : 0;
  
  var amountOfErrors = 0;
  console.log(stats.dailyWinsTries, "dailyWinsTries");
  console.log(GamesPlayed, "GamesPlayed");
  for (const error in stats.dailyWinsTries) {
    amountOfErrors += stats.dailyWinsTries[error];
    console.log( stats.dailyWinsTries[error], "dailyWinsTries[i]");
  }
  const avrageErrors = amountOfErrors / GamesPlayed; 
  console.log(avrageErrors, "avrageErrors");


  const weeklyData = Object.entries(weeklyWins)
  .sort(([weekA], [weekB]) => weekA.localeCompare(weekB)) // sort by week
  .map(([week, wins]) => ({ week, wins }));

  //Display the stats
  return (
    <div className="player-stats">
      <h2>Singleplayer Stats</h2>
      <p>Games Played: {GamesPlayed}</p>
      <p>Wins: {Wins}</p>
      <p>Losses: {Losses}</p>
      <p>Win Rate: {winRate}%</p>
      <p>Average Daily Wins: {averageDailyWins}</p> 
      <p>Average Errors: {avrageErrors}</p>

      <h3>Weekly Wins</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={weeklyData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="week" />
          <YAxis />
          <Tooltip />
          <Bar dataKey="wins" fill="#8884d8" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default SingleStats;