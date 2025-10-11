"use client";

import React, { useState, useEffect, useRef } from "react";

const MAZES = [
  // Level 1: 7x7
  [
    [1,1,1,1,1,1,1],
    [1,0,0,0,0,0,1],
    [1,0,1,1,0,0,1],
    [1,0,1,0,0,1,1],
    [1,0,0,0,1,0,1],
    [1,1,1,0,0,0,1],
    [1,1,1,1,1,1,1],
  ],
  // Level 2: 9x9
  [
    [1,1,1,1,1,1,1,1,1],
    [1,0,0,0,1,0,0,0,1],
    [1,0,1,0,1,0,1,0,1],
    [1,0,1,0,0,0,1,0,1],
    [1,0,1,1,1,0,1,0,1],
    [1,0,0,0,0,0,1,0,1],
    [1,1,1,1,1,0,1,0,1],
    [1,0,0,0,0,0,0,0,1],
    [1,1,1,1,1,1,1,1,1],
  ],
  // Level 3: 11x11
  [
    [1,1,1,1,1,1,1,1,1,1,1],
    [1,0,0,0,1,0,0,0,0,0,1],
    [1,0,1,0,1,0,1,1,1,0,1],
    [1,0,1,0,0,0,0,0,1,0,1],
    [1,0,1,1,1,1,1,0,1,0,1],
    [1,0,0,0,0,0,1,0,0,0,1],
    [1,1,1,1,1,0,1,1,1,0,1],
    [1,0,0,0,1,0,0,0,1,0,1],
    [1,0,1,0,1,1,1,0,1,0,1],
    [1,0,0,0,0,0,0,0,0,0,1],
    [1,1,1,1,1,1,1,1,1,1,1],
  ],
];

const TILE_SIZE = 50;

export default function FocusMaze() {
  const [level, setLevel] = useState(0);
  const [player, setPlayer] = useState({ x: 1, y: 1 });
  const [completed, setCompleted] = useState(false);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const currentMaze = MAZES[level];
  const goal = { x: currentMaze[0].length - 2, y: currentMaze.length - 2 };

  // Move player
  const movePlayer = (dx: number, dy: number) => {
    if (completed) return;

    const newX = player.x + dx;
    const newY = player.y + dy;

    if (currentMaze[newY][newX] === 0) {
      setPlayer({ x: newX, y: newY });
      if (newX === goal.x && newY === goal.y) {
        setCompleted(true);
      }
    }
  };

  // Keyboard controls
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (completed) return;

      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) {
        e.preventDefault();
      }

      if (e.key === "ArrowUp") movePlayer(0, -1);
      if (e.key === "ArrowDown") movePlayer(0, 1);
      if (e.key === "ArrowLeft") movePlayer(-1, 0);
      if (e.key === "ArrowRight") movePlayer(1, 0);
    };

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [player, completed]);

  // Touch gestures
  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartRef.current) return;
    const touch = e.changedTouches[0];
    const dx = touch.clientX - touchStartRef.current.x;
    const dy = touch.clientY - touchStartRef.current.y;

    const absX = Math.abs(dx);
    const absY = Math.abs(dy);

    if (Math.max(absX, absY) < 20) return;

    if (absX > absY) {
      dx > 0 ? movePlayer(1, 0) : movePlayer(-1, 0);
    } else {
      dy > 0 ? movePlayer(0, 1) : movePlayer(0, -1);
    }

    touchStartRef.current = null;
  };

  const handleNextLevel = () => {
    if (level < MAZES.length - 1) {
      setLevel(level + 1);
      setPlayer({ x: 1, y: 1 });
      setCompleted(false);
    } else {
      alert("🎉 You completed all levels mindfully!");
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-b from-blue-50 to-blue-100 p-4">
      <h1 className="text-2xl font-semibold mb-2 text-blue-800">
        Focus Maze - Level {level + 1}
      </h1>
      <p className="mb-4 text-blue-700">
        Move the dot mindfully to reach the green goal.
      </p>

      <div
        className="relative touch-none"
        style={{
          width: currentMaze[0].length * TILE_SIZE,
          height: currentMaze.length * TILE_SIZE,
        }}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {currentMaze.map((row, y) =>
          row.map((cell, x) => (
            <div
              key={`${x}-${y}`}
              className="absolute border border-blue-200 transition-colors duration-300"
              style={{
                top: y * TILE_SIZE,
                left: x * TILE_SIZE,
                width: TILE_SIZE,
                height: TILE_SIZE,
                backgroundColor:
                  cell === 1
                    ? "rgba(203, 213, 225, 0.8)"
                    : "rgba(255, 255, 255, 0.9)",
                borderRadius: cell === 0 ? 12 : 0,
              }}
            />
          ))
        )}

        {/* Player */}
        <div
          className="absolute bg-blue-500 rounded-full shadow-lg transition-all duration-200"
          style={{
            width: TILE_SIZE * 0.6,
            height: TILE_SIZE * 0.6,
            top: player.y * TILE_SIZE + TILE_SIZE * 0.2,
            left: player.x * TILE_SIZE + TILE_SIZE * 0.2,
          }}
        />

        {/* Goal */}
        <div
          className="absolute bg-green-400 rounded-full shadow-md animate-pulse"
          style={{
            width: TILE_SIZE * 0.6,
            height: TILE_SIZE * 0.6,
            top: goal.y * TILE_SIZE + TILE_SIZE * 0.2,
            left: goal.x * TILE_SIZE + TILE_SIZE * 0.2,
          }}
        />
      </div>

      {/* Mobile buttons */}
      <div className="flex flex-col items-center mt-6 sm:hidden">
        <button
          onClick={() => movePlayer(0, -1)}
          className="bg-blue-300 p-4 rounded-lg text-white mb-2 w-20"
        >
          ↑
        </button>
        <div className="flex gap-2">
          <button
            onClick={() => movePlayer(-1, 0)}
            className="bg-blue-300 p-4 rounded-lg text-white w-20"
          >
            ←
          </button>
          <button
            onClick={() => movePlayer(1, 0)}
            className="bg-blue-300 p-4 rounded-lg text-white w-20"
          >
            →
          </button>
        </div>
        <button
          onClick={() => movePlayer(0, 1)}
          className="bg-blue-300 p-4 rounded-lg text-white mt-2 w-20"
        >
          ↓
        </button>
      </div>

      {completed && (
        <div className="mt-6 p-4 bg-green-100 border border-green-300 rounded-lg text-green-800 flex flex-col items-center">
          <div>🎉 You completed Level {level + 1}!</div>
          {level < MAZES.length - 1 && (
            <button
              onClick={handleNextLevel}
              className="mt-2 bg-blue-400 text-white px-4 py-2 rounded-lg"
            >
              Next Level
            </button>
          )}
          {level === MAZES.length - 1 && <div>🎉 You completed all levels mindfully!</div>}
        </div>
      )}
    </div>
  );
}