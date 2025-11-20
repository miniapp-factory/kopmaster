"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Share } from "@/components/share";
import { url } from "@/lib/metadata";

const GRID_SIZE = 4;
const TILE_VALUES = [2, 4];
const TILE_PROBABILITIES = [0.9, 0.1];

function getRandomTile() {
  const rand = Math.random();
  return rand < TILE_PROBABILITIES[0] ? TILE_VALUES[0] : TILE_VALUES[1];
}

function cloneGrid(grid: number[][]) {
  return grid.map(row => [...row]);
}

export function Game2048() {
  const [grid, setGrid] = useState<number[][]>(Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(0)));
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [won, setWon] = useState(false);

  const addRandomTile = useCallback((g: number[][]) => {
    const empty: [number, number][] = [];
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        if (g[r][c] === 0) empty.push([r, c]);
      }
    }
    if (empty.length === 0) return g;
    const [r, c] = empty[Math.floor(Math.random() * empty.length)];
    g[r][c] = getRandomTile();
    return g;
  }, []);

  const initGame = useCallback(() => {
    let newGrid = Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(0));
    newGrid = addRandomTile(newGrid);
    newGrid = addRandomTile(newGrid);
    setGrid(newGrid);
    setScore(0);
    setGameOver(false);
    setWon(false);
  }, [addRandomTile]);

  useEffect(() => {
    initGame();
  }, [initGame]);

  const compress = (row: number[]) => {
    const newRow = row.filter(v => v !== 0);
    while (newRow.length < GRID_SIZE) newRow.push(0);
    return newRow;
  };

  const merge = (row: number[]) => {
    let newRow = [...row];
    for (let i = 0; i < GRID_SIZE - 1; i++) {
      if (newRow[i] !== 0 && newRow[i] === newRow[i + 1]) {
        newRow[i] *= 2;
        newRow[i + 1] = 0;
        setScore(prev => prev + newRow[i]);
        if (newRow[i] === 2048) setWon(true);
      }
    }
    return newRow;
  };

  const moveLeft = () => {
    let moved = false;
    const newGrid = cloneGrid(grid);
    for (let r = 0; r < GRID_SIZE; r++) {
      const compressed = compress(newGrid[r]);
      const merged = merge(compressed);
      const final = compress(merged);
      if (!moved && JSON.stringify(final) !== JSON.stringify(grid[r])) moved = true;
      newGrid[r] = final;
    }
    if (moved) {
      setGrid(addRandomTile(newGrid));
    }
  };

  const moveRight = () => {
    let moved = false;
    const newGrid = cloneGrid(grid);
    for (let r = 0; r < GRID_SIZE; r++) {
      const reversed = [...newGrid[r]].reverse();
      const compressed = compress(reversed);
      const merged = merge(compressed);
      const final = compress(merged).reverse();
      if (!moved && JSON.stringify(final) !== JSON.stringify(grid[r])) moved = true;
      newGrid[r] = final;
    }
    if (moved) {
      setGrid(addRandomTile(newGrid));
    }
  };

  const transpose = (g: number[][]) => {
    const t: number[][] = Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(0));
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        t[c][r] = g[r][c];
      }
    }
    return t;
  };

  const moveUp = () => {
    let moved = false;
    let newGrid = transpose(grid);
    for (let r = 0; r < GRID_SIZE; r++) {
      const compressed = compress(newGrid[r]);
      const merged = merge(compressed);
      const final = compress(merged);
      if (!moved && JSON.stringify(final) !== JSON.stringify(newGrid[r])) moved = true;
      newGrid[r] = final;
    }
    newGrid = transpose(newGrid);
    if (moved) {
      setGrid(addRandomTile(newGrid));
    }
  };

  const moveDown = () => {
    let moved = false;
    let newGrid = transpose(grid);
    for (let r = 0; r < GRID_SIZE; r++) {
      const reversed = [...newGrid[r]].reverse();
      const compressed = compress(reversed);
      const merged = merge(compressed);
      const final = compress(merged).reverse();
      if (!moved && JSON.stringify(final) !== JSON.stringify(newGrid[r])) moved = true;
      newGrid[r] = final;
    }
    newGrid = transpose(newGrid);
    if (moved) {
      setGrid(addRandomTile(newGrid));
    }
  };

  const checkGameOver = () => {
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        if (grid[r][c] === 0) return false;
        if (c < GRID_SIZE - 1 && grid[r][c] === grid[r][c + 1]) return false;
        if (r < GRID_SIZE - 1 && grid[r][c] === grid[r + 1][c]) return false;
      }
    }
    return true;
  };

  useEffect(() => {
    if (!gameOver && checkGameOver()) setGameOver(true);
  }, [grid, gameOver]);

  const handleKey = (e: KeyboardEvent) => {
    if (gameOver) return;
    switch (e.key) {
      case "ArrowUp":
        moveUp();
        break;
      case "ArrowDown":
        moveDown();
        break;
      case "ArrowLeft":
        moveLeft();
        break;
      case "ArrowRight":
        moveRight();
        break;
    }
  };

  useEffect(() => {
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [handleKey]);

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="grid grid-cols-4 gap-2">
        {grid.flat().map((val, idx) => (
          <div
            key={idx}
            className={`flex items-center justify-center h-16 w-16 rounded-md text-2xl font-bold ${
              val === 0
                ? "bg-gray-200 text-gray-500"
                : val < 256
                ? "bg-yellow-200 text-yellow-800"
                : val < 512
                ? "bg-orange-200 text-orange-800"
                : val < 1024
                ? "bg-red-200 text-red-800"
                : "bg-purple-200 text-purple-800"
            }`}
          >
            {val !== 0 ? val : ""}
          </div>
        ))}
      </div>
      <div className="flex gap-2">
        <Button onClick={moveUp} aria-label="Move Up">↑</Button>
        <Button onClick={moveDown} aria-label="Move Down">↓</Button>
        <Button onClick={moveLeft} aria-label="Move Left">←</Button>
        <Button onClick={moveRight} aria-label="Move Right">→</Button>
      </div>
      <div className="flex gap-4">
        <span className="text-xl">Score: {score}</span>
        {gameOver && (
          <Button onClick={initGame} variant="outline">
            Restart
          </Button>
        )}
      </div>
      {gameOver && (
        <div className="flex flex-col items-center gap-2">
          <span className="text-lg">
            {won ? "You won!" : "Game over!"}
          </span>
          <Share text={`I scored ${score} in 2048! ${url}`} />
        </div>
      )}
    </div>
  );
}
