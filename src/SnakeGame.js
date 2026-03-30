import React, { useState, useEffect, useRef } from "react";
import "./SnakeGame.css";

const SnakeGame = ({ username, onGameEnd, onReturnHome }) => {
  const canvasRef = useRef(null);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [isWon, setIsWon] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [snake, setSnake] = useState([{ x: 10, y: 10 }]);
  const [food, setFood] = useState({ x: 15, y: 15 });
  const [obstacles, setObstacles] = useState([
    { x: 2, y: 3 },
    { x: 17, y: 16 },
    { x: 7, y: 12 },
    { x: 15, y: 8 },
    { x: 12, y: 18 },
  ]);
  const [direction, setDirection] = useState({ x: 1, y: 0 });
  const [nextDirection, setNextDirection] = useState({ x: 1, y: 0 });
  const gameLoopRef = useRef(null);

  const GRID_SIZE = 20;
  const CANVAS_SIZE = 400;
  const TILE_SIZE = CANVAS_SIZE / GRID_SIZE;

  // Generate random valid position for food/obstacle
  const getRandomCell = () => {
    return {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
    };
  };

  const isCellOccupied = (cell) => {
    if (snake.some((segment) => segment.x === cell.x && segment.y === cell.y)) return true;
    if (obstacles.some((obs) => obs.x === cell.x && obs.y === cell.y)) return true;
    if (food.x === cell.x && food.y === cell.y) return true;
    return false;
  };

  const generateFood = () => {
    let newFood;
    do {
      newFood = getRandomCell();
    } while (isCellOccupied(newFood));
    return newFood;
  };

  const generateObstacles = () => {
    const newObs = [];
    while (newObs.length < 5) {
      const candidate = getRandomCell();
      const isTaken =
        snake.some((segment) => segment.x === candidate.x && segment.y === candidate.y) ||
        newObs.some((obs) => obs.x === candidate.x && obs.y === candidate.y) ||
        (food.x === candidate.x && food.y === candidate.y);

// Avoid spawning obstacles at snake head row/column (even at start)
    const head = snake[0];
    const isLineBlocked =
      candidate.y === head.y ||
      candidate.x === head.x;

      if (!isTaken && !isLineBlocked) {
        newObs.push(candidate);
      }
    }
    return newObs;
  };

  // End game
  const endGame = () => {
    setGameOver(true);
    clearInterval(gameLoopRef.current);
    if (onGameEnd) {
      onGameEnd(username, score);
    }
  };

  // Check for win condition
  useEffect(() => {
    const maxCells = GRID_SIZE * GRID_SIZE - 6;
    if (snake.length >= maxCells && !gameOver) {
      setIsWon(true);
      setGameOver(true);
      clearInterval(gameLoopRef.current);
      if (onGameEnd) {
        onGameEnd(username, score);
      }
    }
  }, [snake, gameOver, username, score, onGameEnd]);

  // Calculate game speed based on score
  const getGameSpeed = () => {
    // Start at 200ms (slow), increase gradually by 0.1ms for every point scored
    // Minimum speed is 50ms (maximum difficulty)
    const baseSpeed = 200;
    const speed = Math.max(baseSpeed - (score * 0.25), 50);
    return speed;
  };

  // Game loop
  useEffect(() => {
    if (gameOver || isPaused) return;

    const gameSpeed = getGameSpeed();

    gameLoopRef.current = setInterval(() => {
      setSnake((prevSnake) => {
        let newSnake = [...prevSnake];
        const head = newSnake[0];

        const newHead = {
          x: (head.x + nextDirection.x + GRID_SIZE) % GRID_SIZE,
          y: (head.y + nextDirection.y + GRID_SIZE) % GRID_SIZE,
        };

        // Check collision with self
        if (newSnake.some((segment) => segment.x === newHead.x && segment.y === newHead.y)) {
          endGame();
          return prevSnake;
        }

        newSnake.unshift(newHead);

        if (newHead.x === food.x && newHead.y === food.y) {
          setScore((prevScore) => prevScore + 10);
          setFood(generateFood());
          setObstacles(generateObstacles());
        } else {
          newSnake.pop();
        }

        // Check obstacle collision
        if (obstacles.some((obs) => obs.x === newHead.x && obs.y === newHead.y)) {
          endGame();
          return prevSnake;
        }

        setDirection(nextDirection);
        return newSnake;
      });
    }, gameSpeed);

    return () => clearInterval(gameLoopRef.current);
  }, [gameOver, isPaused, nextDirection, food, score]);

  // Handle keyboard input
  useEffect(() => {
    const handleKeyPress = (event) => {
      if (gameOver || isPaused) return;

      switch (event.key) {
        case "ArrowUp":
          if (direction.y === 0) setNextDirection({ x: 0, y: -1 });
          event.preventDefault();
          break;
        case "ArrowDown":
          if (direction.y === 0) setNextDirection({ x: 0, y: 1 });
          event.preventDefault();
          break;
        case "ArrowLeft":
          if (direction.x === 0) setNextDirection({ x: -1, y: 0 });
          event.preventDefault();
          break;
        case "ArrowRight":
          if (direction.x === 0) setNextDirection({ x: 1, y: 0 });
          event.preventDefault();
          break;
        case " ":
        case "Spacebar":
          setIsPaused((prev) => !prev);
          event.preventDefault();
          break;
        default:
          break;
      }
    };

    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, [direction, gameOver, isPaused]);

  // Draw game on canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");

    // Clear canvas
    ctx.fillStyle = "#111";
    ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    // Draw grid
    ctx.strokeStyle = "#333";
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= GRID_SIZE; i++) {
      ctx.beginPath();
      ctx.moveTo(i * TILE_SIZE, 0);
      ctx.lineTo(i * TILE_SIZE, CANVAS_SIZE);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, i * TILE_SIZE);
      ctx.lineTo(CANVAS_SIZE, i * TILE_SIZE);
      ctx.stroke();
    }

    // Draw snake
    snake.forEach((segment, index) => {
      ctx.fillStyle = index === 0 ? "#00ff00" : "#00cc00";
      ctx.fillRect(
        segment.x * TILE_SIZE + 1,
        segment.y * TILE_SIZE + 1,
        TILE_SIZE - 2,
        TILE_SIZE - 2
      );
    });

    // Draw obstacles
    obstacles.forEach((obs) => {
      ctx.fillStyle = "#0074D9"; // blue
      ctx.fillRect(
        obs.x * TILE_SIZE + 1,
        obs.y * TILE_SIZE + 1,
        TILE_SIZE - 2,
        TILE_SIZE - 2
      );
    });

    // Draw food
    ctx.fillStyle = "#ff4444";
    ctx.beginPath();
    ctx.arc(
      food.x * TILE_SIZE + TILE_SIZE / 2,
      food.y * TILE_SIZE + TILE_SIZE / 2,
      TILE_SIZE / 2 - 2,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }, [snake, food]);

  return (
    <div className="snake-game-container">
      <div className="game-header">
        <h2>🐍 Snake Game</h2>
        <p>Player: <strong>{username}</strong></p>
      </div>

      <div className="game-content">
        <div className="canvas-wrapper">
          <canvas
            ref={canvasRef}
            width={CANVAS_SIZE}
            height={CANVAS_SIZE}
            className="game-canvas"
          />
        </div>

        <div className="game-info">
          <h3>Score: <strong>{score}</strong></h3>
          <button
            className="pause-button"
            onClick={() => setIsPaused((prev) => !prev)}
          >
            {isPaused ? "Resume" : "Pause"}
          </button>
          <p>Use arrow keys to move</p>
          <p>Press Space to pause/resume</p>

          {gameOver && (
            <div className="game-over-screen">
              <h3>Game Over!</h3>
              <p>Final Score: {score}</p>
              <button onClick={() => window.location.reload()}>
                Play Again
              </button>
              <button onClick={onReturnHome} className="home-btn">
                Home
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SnakeGame;