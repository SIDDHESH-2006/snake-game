import React, { useState } from "react";
import "./landingPage.css";

const LandingPage = ({ leaderboard, onResetLeaderboard, startGame }) => {
  const [selectedPlayer, setSelectedPlayer] = useState("");

  const handleStart = () => {
    if (!selectedPlayer) {
      alert("Please select a player");
      return;
    }
    startGame(selectedPlayer);
  };

  return (
    <div className="landing-container">
      <h1>🐍 Snake Game</h1>

      <div className="player-selection">
        <h2>Select Player</h2>
        <div className="player-buttons">
          {leaderboard.map((player) => (
            <button
              key={player.name}
              className={`player-button ${
                selectedPlayer === player.name ? "active" : ""
              }`}
              onClick={() => setSelectedPlayer(player.name)}
            >
              {player.name}
            </button>
          ))}
        </div>
      </div>

      <div className="leaderboard">
        <div className="leaderboard-header">
          <h3>🏆 Leaderboard</h3>
          <button className="reset-button" onClick={onResetLeaderboard}>
            Reset Scores
          </button>
        </div>

        <ul>
          {leaderboard.map((player, index) => (
            <li key={player.name}>
              #{index + 1} — {player.name}: {player.score}
            </li>
          ))}
        </ul>
      </div>

      <button className="play-button" onClick={handleStart}>
        Play Game
      </button>
    </div>
  );
};

export default LandingPage;