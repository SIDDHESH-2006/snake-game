import React from "react";
import "./Leaderboard.css";

const Leaderboard = ({ scores }) => {
  return (
    <div className="leaderboard">
      <h3>🏆 Leaderboard</h3>

      {scores.length === 0 ? (
        <p>No scores yet</p>
      ) : (
        <ul>
          {scores.map((entry, index) => (
            <li key={index}>
              #{index + 1} — {entry.name}: {entry.score}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default Leaderboard;