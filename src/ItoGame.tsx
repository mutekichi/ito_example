import React, { useState } from "react";

type Phase = "setup" | "distribution" | "discussion" | "result";

interface Player {
  id: string;
  name: string;
  icon: string;
  secretNum: number;
}

const AVAILABLE_ICONS = ["🐱", "🤖", "🐵", "🐶", "🐻", "🐸"];

export default function ItoGame() {
  const [phase, setPhase] = useState<Phase>("setup");
  const [playerCount, setPlayerCount] = useState<number>(5);
  const [playerNames, setPlayerNames] = useState<string[]>(Array(5).fill(""));
  const [players, setPlayers] = useState<Player[]>([]);
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState<number>(0);
  const [isRevealed, setIsRevealed] = useState<boolean>(false);

  const handleCountChange = (count: number) => {
    setPlayerCount(count);
    setPlayerNames(Array(count).fill(""));
  };

  const handleNameChange = (index: number, value: string) => {
    const updated = [...playerNames];
    updated[index] = value;
    setPlayerNames(updated);
  };

  const startGame = () => {
    // Generate unique random numbers 1-100
    const nums: number[] = [];
    while (nums.length < playerCount) {
      const r = Math.floor(Math.random() * 100) + 1;
      if (!nums.includes(r)) {
        nums.push(r);
      }
    }

    const initialized: Player[] = playerNames.map((name, i) => ({
      id: `player-${i}`,
      name: name.trim() || `Player ${i + 1}`,
      icon: AVAILABLE_ICONS[i % AVAILABLE_ICONS.length],
      secretNum: nums[i],
    }));

    setPlayers(initialized);
    setCurrentPlayerIndex(0);
    setPhase("distribution");
  };

  const nextPlayer = () => {
    if (currentPlayerIndex < players.length - 1) {
      setCurrentPlayerIndex(currentPlayerIndex + 1);
    } else {
      setPhase("discussion");
    }
  };

  const moveCard = (index: number, direction: "up" | "down") => {
    if (direction === "up" && index === 0) return;
    if (direction === "down" && index === players.length - 1) return;

    const targetIndex = direction === "up" ? index - 1 : index + 1;
    const updated = [...players];
    const temp = updated[index];
    updated[index] = updated[targetIndex];
    updated[targetIndex] = temp;
    setPlayers(updated);
  };

  const calculateScore = () => {
    let inversions = 0;
    const n = players.length;
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        if (players[i].secretNum > players[j].secretNum) {
          inversions++;
        }
      }
    }
    const maxInversions = (n * (n - 1)) / 2;
    return maxInversions - inversions;
  };

  const resetGame = () => {
    setPhase("setup");
    setPlayers([]);
    setCurrentPlayerIndex(0);
    setIsRevealed(false);
  };

  return (
    <div className="max-w-md mx-auto my-8 p-6 bg-slate-50 rounded-xl shadow-md font-sans text-slate-800">
      <h1 className="text-2xl font-bold text-center mb-6 text-indigo-600">ito System</h1>

      {/* 1. Setup Phase */}
      {phase === "setup" && (
        <div>
          <div className="mb-4">
            <label className="block text-sm font-semibold mb-2">Number of Players</label>
            <div className="flex gap-2">
              {[3, 4, 5, 6].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => handleCountChange(num)}
                  className={`flex-1 py-2 rounded font-medium border ${
                    playerCount === num
                      ? "bg-indigo-600 text-white border-indigo-600"
                      : "bg-white text-slate-600 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {num}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3 mb-6">
            <label className="block text-sm font-semibold">Player Names</label>
            {Array.from({ length: playerCount }).map((_, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="text-xl">{AVAILABLE_ICONS[i % AVAILABLE_ICONS.length]}</span>
                <input
                  type="text"
                  placeholder={`Player ${i + 1}`}
                  value={playerNames[i] || ""}
                  onChange={(e) => handleNameChange(i, e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded focus:outline-none focus:border-indigo-500"
                />
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={startGame}
            className="w-full py-3 bg-indigo-600 text-white font-bold rounded-lg shadow hover:bg-indigo-700 transition"
          >
            Start Game
          </button>
        </div>
      )}

      {/* 2. Distribution Phase */}
      {phase === "distribution" && players[currentPlayerIndex] && (
        <div className="text-center">
          <div className="mb-6">
            <span className="text-4xl">{players[currentPlayerIndex].icon}</span>
            <h2 className="text-xl font-bold mt-2">
              Pass to {players[currentPlayerIndex].name}
            </h2>
            <p className="text-sm text-slate-500 mt-1">Ensure others cannot see the screen</p>
          </div>

          <div
            onPointerDown={() => setIsRevealed(true)}
            onPointerUp={() => setIsRevealed(false)}
            onPointerLeave={() => setIsRevealed(false)}
            className="w-full h-40 bg-white border-2 border-dashed border-slate-300 rounded-xl flex flex-col items-center justify-center cursor-pointer select-none active:bg-slate-100 transition mb-6"
          >
            {isRevealed ? (
              <div className="text-5xl font-black text-indigo-600 animate-pulse">
                {players[currentPlayerIndex].secretNum}
              </div>
            ) : (
              <div className="text-slate-400 font-medium">
                Press & Hold to Reveal
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={nextPlayer}
            className="w-full py-3 bg-slate-800 text-white font-bold rounded-lg shadow hover:bg-slate-900 transition"
          >
            {currentPlayerIndex === players.length - 1 ? "Go to Discussion" : "Next Player"}
          </button>
        </div>
      )}

      {/* 3. Discussion Phase */}
      {phase === "discussion" && (
        <div>
          <div className="mb-4 text-center">
            <h2 className="text-xl font-bold">Discussion & Reorder</h2>
            <p className="text-sm text-slate-500 mt-1">Sort from Smallest to Largest</p>
          </div>

          <div className="space-y-2 mb-6">
            {players.map((player, index) => (
              <div
                key={player.id}
                className="flex items-center justify-between p-3 bg-white border border-slate-200 rounded-lg shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{player.icon}</span>
                  <span className="font-semibold">{player.name}</span>
                </div>
                <div className="flex gap-1">
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => moveCard(index, "up")}
                    className="p-2 border border-slate-200 rounded bg-slate-50 disabled:opacity-30 hover:bg-slate-100 text-sm"
                  >
                    ▲
                  </button>
                  <button
                    type="button"
                    disabled={index === players.length - 1}
                    onClick={() => moveCard(index, "down")}
                    className="p-2 border border-slate-200 rounded bg-slate-50 disabled:opacity-30 hover:bg-slate-100 text-sm"
                  >
                    ▼
                  </button>
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setPhase("result")}
            className="w-full py-3 bg-indigo-600 text-white font-bold rounded-lg shadow hover:bg-indigo-700 transition"
          >
            Reveal Results
          </button>
        </div>
      )}

      {/* 4. Result Phase */}
      {phase === "result" && (
        <div>
          <div className="mb-6 text-center">
            <h2 className="text-xl font-bold">Final Results</h2>
            <div className="mt-3 p-4 bg-indigo-50 border border-indigo-100 rounded-xl">
              <span className="text-sm text-indigo-600 font-semibold block">Team Score</span>
              <span className="text-4xl font-black text-indigo-700">{calculateScore()}</span>
              <span className="text-xs text-indigo-500 block mt-1">
                Max Score: {(players.length * (players.length - 1)) / 2} points
              </span>
            </div>
          </div>

          <div className="space-y-2 mb-6">
            {players.map((player) => (
              <div
                key={player.id}
                className="flex items-center justify-between p-3 bg-white border border-slate-200 rounded-lg shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{player.icon}</span>
                  <span className="font-semibold">{player.name}</span>
                </div>
                <div className="text-xl font-bold text-indigo-600 px-3 py-1 bg-indigo-50 rounded-md">
                  {player.secretNum}
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={resetGame}
            className="w-full py-3 bg-slate-800 text-white font-bold rounded-lg shadow hover:bg-slate-900 transition"
          >
            Submit & Play Again
          </button>
        </div>
      )}
    </div>
  );
}
