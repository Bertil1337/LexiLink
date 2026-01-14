import React, { useEffect, useState } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../DbHandler';
import { format } from 'date-fns';
import './PlayerStats.css';

const MatchHistory = () => {
  const { user, isAuthenticated } = useAuth0();
  const [history, setHistory] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');

  // Fetch match history from Firestore
  useEffect(() => {
    const fetchHistory = async () => {
      if (!isAuthenticated || !user) return;

      try {
        const userRef = doc(db, 'Users', user.sub);
        const docSnap = await getDoc(userRef);

        if (docSnap.exists()) {
          const data = docSnap.data();
          setHistory(data.matchHistory || []);
        }
      } catch (error) {
        console.error('Error fetching match history:', error);
      }
    };

    fetchHistory();
  }, [isAuthenticated, user]);

  // Group matches by opponent
  const opponentMatches = {};
  history.forEach((match) => {
    const opponent = match.opponentName || match.opponentId || 'Unknown';
    if (!opponentMatches[opponent]) {
      opponentMatches[opponent] = [];
    }
    opponentMatches[opponent].push(match);
  });

  // Filter opponents based on search
  const filteredOpponents = Object.entries(opponentMatches).filter(
    ([opponent]) => opponent.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (!isAuthenticated) return <p>Please log in to view match history.</p>;

  return (
    <div className="player-stats">
      <h2>Match Summary by Opponent</h2>

      <input
        type="text"
        placeholder="Search opponent..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        className="search-input"
      />

      <div className="opponent-grid">
        {filteredOpponents.length === 0 ? (
          <p>No opponents found.</p>
        ) : (
          filteredOpponents.map(([opponent, matches]) => {
            const wins = matches.filter((m) => m.result === 'win').length;
            const losses = matches.filter((m) => m.result === 'loss').length;
            const winRate =
              matches.length > 0 ? ((wins / matches.length) * 100).toFixed(1) : '0';

            return (
              <div className="opponent-card" key={opponent}>
                <h4>{opponent}</h4>
                <p>Matches: {matches.length}</p>
                <p>Wins: {wins}</p>
                <p>Losses: {losses}</p>
                <p>Win Rate: {winRate}%</p>
                <hr />
                <div className="match-list">
                  {matches
                    .slice()
                    .reverse()
                    .map((match, index) => {
                      const isTimestamp = typeof match.date?.toDate === 'function';
                      const date = isTimestamp
                        ? format(match.date.toDate(), 'yyyy-MM-dd HH:mm')
                        : format(new Date(match.date), 'yyyy-MM-dd HH:mm');

                      return (
                        <div className="match-box" key={index}>
                          <div className={`match-result ${match.result}`}>
                            <h5>{match.result === 'win' ? '🤑 Win' : '🤕 Loss'}</h5>
                            <p className="match-date">{date}</p>
                          </div>
                          {match.categoriesSolved !== undefined &&
                            match.opponentCategoriesSolved !== undefined && (
                              <div className="match-score">
                                <p className="score-label">Categories taken before game ended:</p>
                                <p className="score-values">
                                  <strong>You:</strong> {match.categoriesSolved} &nbsp;|&nbsp;
                                  <strong>Opponent:</strong> {match.opponentCategoriesSolved}
                                </p>
                              </div>
                            )}
                        </div>
                      );
                    })}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default MatchHistory;
