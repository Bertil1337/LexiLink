import { useState, useEffect } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import { Link } from 'react-router-dom'; // Import Link
import LoginButton from './Login/LoginButton';
import LogoutButton from './Login/LogoutButton';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from './DbHandler'; // Adjust the path if needed

function Header({ title }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { isAuthenticated, user } = useAuth0();
  const [playerStats, setPlayerStats] = useState(null);

  const toggleMenu = () => {
    setIsMenuOpen((prev) => !prev);
  };

  // Function to save player stats to Firestore
  const savePlayerStats = async (stats) => {
    if (isAuthenticated && user) {
      try {
        const userRef = doc(db, 'Users', user.sub); // Save to the Users collection
        await setDoc(
          userRef,
          {
            ...stats, // Save the stats object
            UserName: user.name || 'Anonymous', // Save the user's name
            lastUpdated: new Date().toISOString(), // Add a timestamp
          },
          { merge: true } // Merge with existing data
        );
        console.log('Player stats saved successfully!');
      } catch (error) {
        console.error('Error saving player stats:', error);
      }
    }
  };

  // This hook fetches the user doc from Firestore when the component mounts
  useEffect(() => {
    const fetchPlayerStats = async () => {
      if (isAuthenticated && user) {
        try {
          const userRef = doc(db, 'Users', user.sub); // Fetch from the Users collection
          const docSnap = await getDoc(userRef);

          if (docSnap.exists()) {
            const stats = docSnap.data();
            setPlayerStats(stats); // Only fetch stats, do not modify
          } else {
            console.log('No player stats found for this user. Creating new stats...');
            const newStats = {
              GamesPlayed: 0, // Initialize to 0
              Wins: 0,
              Losses: 0,
            };

            // Save new stats to Firestore
            savePlayerStats(newStats);
            setPlayerStats(newStats);
          }
        } catch (error) {
          console.error('Error fetching player stats:', error);
        }
      }
    };

    fetchPlayerStats();
  }, [isAuthenticated, user]);

  return (
    <header className="header">
      <h1>{title}</h1>
      <nav className="menu">
        <button onClick={toggleMenu} className="menu-button">
          Menu
        </button>
        {isMenuOpen && (
          <ul className="dropdown">
            <li><Link to="/lexilink">Lexilink</Link></li>
            <li><Link to="/PlayerStats">PlayerStats</Link></li>
            <li><Link to="/LeaderBoard">LeaderBoard</Link></li>
            <li><Link to="/MatchHistory">MatchHistory</Link></li>
            <li><Link to="/Singleplayer">Singleplayer</Link></li>
            <li><Link to="/Multiplayer">Multiplayer</Link></li>
            <li><Link to="/settings">Settings</Link></li>
          </ul>
        )}
        {/* Add login/logout button */}
        <div className="auth-buttons">
          {!isAuthenticated ? <LoginButton /> : <LogoutButton />}
        </div>
      </nav>
      
    </header>
  );
}

export default Header;