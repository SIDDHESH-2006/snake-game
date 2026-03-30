import React, { useState, useEffect } from "react";
import SnakeGame from "./SnakeGame";
import LandingPage from "./landingPage";
import "./App.css";

function App() {
  const [gameStarted, setGameStarted] = useState(false);
  const [selectedPlayer, setSelectedPlayer] = useState("");
  const [leaderboard, setLeaderboard] = useState([
    { name: "Player 1", score: 0 },
    { name: "Player 2", score: 0 },
    { name: "Player 3", score: 0 },
    { name: "Player 4", score: 0 },
    { name: "Player 5", score: 0 },
  ]);

  // Load leaderboard from localStorage on app startup
  useEffect(() => {
    const savedLeaderboard = localStorage.getItem("playerLeaderboard");
    if (savedLeaderboard) {
      const parsed = JSON.parse(savedLeaderboard);

      // ✅ FIX: avoid mutating original array
      const sorted = [...parsed].sort((a, b) => b.score - a.score);

      setLeaderboard(sorted);
    }
  }, []);

  const handleGameEnd = (playerName, finalScore) => {
    const updatedLeaderboard = leaderboard.map((player) =>
      player.name === playerName
        ? { ...player, score: Math.max(player.score, finalScore) }
        : player
    );

    // ✅ FIX: clone before sorting
    const sortedLeaderboard = [...updatedLeaderboard].sort(
      (a, b) => b.score - a.score
    );

    setLeaderboard(sortedLeaderboard);
    localStorage.setItem(
      "playerLeaderboard",
      JSON.stringify(sortedLeaderboard)
    );
  };

  const handleResetLeaderboard = () => {
    const resetLeaderboard = [
      { name: "Player 1", score: 0 },
      { name: "Player 2", score: 0 },
      { name: "Player 3", score: 0 },
      { name: "Player 4", score: 0 },
      { name: "Player 5", score: 0 },
    ];

    setLeaderboard(resetLeaderboard);
    localStorage.setItem(
      "playerLeaderboard",
      JSON.stringify(resetLeaderboard)
    );
  };

  return (
    <>
      {gameStarted ? (
        <SnakeGame
          username={selectedPlayer}
          onGameEnd={handleGameEnd}
          onReturnHome={() => setGameStarted(false)}
        />
      ) : (
        <div className="home-container">
          <LandingPage
            leaderboard={leaderboard}
            onResetLeaderboard={handleResetLeaderboard}
            startGame={(playerName) => {
              setSelectedPlayer(playerName);
              setGameStarted(true);
            }}
          />
        </div>
      )}
    </>
  );
}

export default App;