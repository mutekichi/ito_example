import {
  DragDropContext,
  Draggable,
  Droppable,
  type DropResult,
} from "@hello-pangea/dnd";
import { useEffect, useState } from "react";

type Phase = "setup" | "distribution" | "discussion" | "result";

interface Player {
  id: string;
  name: string;
  icon: string;
  secretNum: number;
}

const AVAILABLE_ICONS = [
  "/icons/aloy.png",
  "/icons/astro.png",
  "/icons/toro.png",
  "/icons/crash.png",
  "/icons/piposaru.png",
  "/icons/aloy.png",
  "/icons/kratos.png",
  "/icons/ratchet.png",
  "/icons/fallback.png", // Added a 7th icon just in case, though the 7th player will loop back if omitted
];

export default function ItoGame() {
  const [isMounted, setIsMounted] = useState<boolean>(false);
  const [phase, setPhase] = useState<Phase>("setup");
  const [playerCount, setPlayerCount] = useState<number>(5);
  const [playerNames, setPlayerNames] = useState<string[]>(Array(5).fill(""));
  const [players, setPlayers] = useState<Player[]>([]);
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState<number>(0);
  const [isRevealed, setIsRevealed] = useState<boolean>(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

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
    const nums: number[] = [];
    while (nums.length < playerCount) {
      const r = Math.floor(Math.random() * 100) + 1;
      if (!nums.includes(r)) {
        nums.push(r);
      }
    }

    const initializedPlayers: Player[] = playerNames.map((name, i) => ({
      id: `player-${i}-${Date.now()}`,
      name: name || `Player ${i + 1}`,
      icon: AVAILABLE_ICONS[i % AVAILABLE_ICONS.length],
      secretNum: nums[i],
    }));

    setPlayers(initializedPlayers);
    setPhase("distribution");
    setCurrentPlayerIndex(0);
    setIsRevealed(false);
  };

  const nextPlayer = () => {
    setIsRevealed(false);
    if (currentPlayerIndex < playerCount - 1) {
      setCurrentPlayerIndex(currentPlayerIndex + 1);
    } else {
      setPhase("discussion");
    }
  };

  const showResult = () => {
    setPhase("result");
  };

  const resetGame = () => {
    setPhase("setup");
    setPlayerNames(Array(playerCount).fill(""));
    setPlayers([]);
  };

  const calculateScore = () => {
    let inversions = 0;
    for (let i = 0; i < players.length; i++) {
      for (let j = i + 1; j < players.length; j++) {
        if (players[i].secretNum > players[j].secretNum) {
          inversions++;
        }
      }
    }
    const maxInversions = (players.length * (players.length - 1)) / 2;
    return maxInversions - inversions;
  };

  const handleOnDragEnd = (result: DropResult) => {
    if (!result.destination) return;

    const items = Array.from(players);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    setPlayers(items);
  };

  if (!isMounted) {
    return null;
  }

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-2xl shadow-xl">
      {phase === "setup" && (
        <div className="space-y-8">
          <div className="text-center">
            <h1 className="text-4xl font-black text-indigo-900 mb-2">
              Game Setup
            </h1>
            <p className="text-slate-600">Configure your team</p>
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-700 mb-3">
              Number of Players (5-6)
            </label>
            <div className="flex gap-4">
              {[5, 6].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => handleCountChange(num)}
                  className={`flex-1 py-3 rounded-xl border-2 font-bold text-lg transition-all ${playerCount === num
                    ? "border-indigo-600 bg-indigo-50 text-indigo-700 shadow-md"
                    : "border-slate-200 text-slate-500 hover:border-indigo-300 hover:bg-indigo-50/50"
                    }`}
                >
                  {num} Players
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-700 mb-3">
              Player Names & Icons
            </label>
            <div className="space-y-3">
              {playerNames.map((name, index) => (
                <div key={index} className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center overflow-hidden shrink-0">
                    <img
                      src={AVAILABLE_ICONS[index % AVAILABLE_ICONS.length]}
                      alt="icon"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        // fallback if local image is missing
                        (e.target as HTMLImageElement).src = `https://placehold.co/64x64/png?text=${index + 1}`;
                      }}
                    />
                  </div>
                  <input
                    type="text"
                    value={name}
                    placeholder={`Player ${index + 1} Name`}
                    onChange={(e) => handleNameChange(index, e.target.value)}
                    className="flex-1 p-3 border-2 border-slate-200 rounded-lg focus:border-indigo-500 focus:ring focus:ring-indigo-200 transition outline-none font-medium text-slate-700"
                  />
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={startGame}
            className="w-full py-4 bg-indigo-600 text-white font-bold text-xl rounded-xl shadow-lg hover:bg-indigo-700 hover:shadow-xl transition transform hover:-translate-y-0.5 active:translate-y-0"
          >
            Start Game
          </button>
        </div>
      )}

      {phase === "distribution" && players[currentPlayerIndex] && (
        <div className="text-center py-8">
          <div className="mb-6">
            <h2 className="text-3xl font-bold text-slate-800 mb-4">
              Pass to <span className="text-indigo-600">{players[currentPlayerIndex].name}</span>
            </h2>
            <div className="flex justify-center">
              <div className="w-20 h-20 rounded-full border-4 border-indigo-100 overflow-hidden shadow-md">
                <img
                  src={players[currentPlayerIndex].icon}
                  alt="icon"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = `https://placehold.co/64x64/png?text=Icon`;
                  }}
                />
              </div>
            </div>
            <p className="text-sm text-slate-500 mt-4">Ensure others cannot see the screen</p>
          </div>

          <div
            onPointerDown={() => setIsRevealed(true)}
            onPointerUp={() => setIsRevealed(false)}
            onPointerLeave={() => setIsRevealed(false)}
            className="w-full h-48 bg-white border-4 border-dashed border-indigo-200 hover:border-indigo-400 rounded-2xl flex flex-col items-center justify-center cursor-pointer select-none active:bg-indigo-50 transition-colors mb-8"
          >
            {isRevealed ? (
              <div className="text-8xl font-black text-indigo-600 animate-fade-in">
                {players[currentPlayerIndex].secretNum}
              </div>
            ) : (
              <div className="text-indigo-400 font-bold text-xl">
                Press & Hold to Reveal
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={nextPlayer}
            className="w-full py-4 bg-slate-800 text-white font-bold text-xl rounded-xl shadow hover:bg-slate-900 transition"
          >
            {currentPlayerIndex === players.length - 1 ? "Go to Discussion" : "Next Player"}
          </button>
        </div>
      )}

      {phase === "discussion" && (
        <div className="space-y-8">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-slate-800 mb-2">
              Discussion Time!
            </h1>
            <p className="text-slate-600">
              Drag and drop the cards to arrange them in ascending order.
            </p>
          </div>

          <DragDropContext onDragEnd={handleOnDragEnd}>
            <Droppable droppableId="players" direction="horizontal">
              {(provided) => (
                <div
                  {...provided.droppableProps}
                  ref={provided.innerRef}
                  className="flex gap-4 overflow-x-auto py-4 px-2 bg-slate-50 rounded-xl border-2 border-dashed border-slate-300 min-h-[180px]"
                >
                  {players.map((player, index) => (
                    <Draggable
                      key={player.id}
                      draggableId={player.id}
                      index={index}
                    >
                      {(provided, snapshot) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          {...provided.dragHandleProps}
                          style={provided.draggableProps.style}
                          className="flex-shrink-0"
                        >
                          <div
                            className={`w-28 h-40 bg-indigo-600 rounded-xl shadow-md flex flex-col items-center justify-center p-2 border-4 cursor-grab active:cursor-grabbing ${snapshot.isDragging
                              ? "border-amber-400 shadow-xl"
                              : "border-white"
                              }`}
                          >
                            <div className="w-16 h-16 rounded-full border-2 border-indigo-300 overflow-hidden bg-white">
                              <img
                                src={player.icon}
                                alt={player.name}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src = `https://placehold.co/64x64/png?text=${index + 1}`;
                                }}
                              />
                            </div>
                            <span className="text-indigo-100 font-bold mt-2 text-sm truncate w-full text-center px-1">
                              {player.name}
                            </span>
                          </div>
                        </div>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </DragDropContext>

          <button
            type="button"
            onClick={showResult}
            className="w-full py-4 bg-green-600 text-white font-bold text-xl rounded-xl shadow hover:bg-green-700 transition"
          >
            Lock In & Reveal Results
          </button>
        </div>
      )}

      {phase === "result" && (
        <div className="space-y-8">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-slate-800 mb-2">Results</h1>
            <div className="mt-3 p-4 bg-indigo-50 border border-indigo-100 rounded-xl inline-block">
              <span className="text-sm text-indigo-600 font-semibold block">
                Team Score
              </span>
              <span className="text-5xl font-black text-indigo-700">
                {calculateScore()}
              </span>
              <span className="text-xs text-indigo-500 block mt-1 font-medium">
                Max Score: {(players.length * (players.length - 1)) / 2} points
              </span>
            </div>
          </div>

          <div className="flex gap-4 overflow-x-auto py-4 px-2">
            {players.map((player, index) => (
              <div
                key={player.id}
                className="flex-shrink-0 w-28 h-40 bg-white rounded-xl shadow-md flex flex-col items-center p-2 border-2 border-slate-200 relative"
              >
                <div className="absolute top-2 left-2 text-xs font-bold text-slate-400">
                  #{index + 1}
                </div>
                <div className="w-12 h-12 rounded-full border border-slate-200 overflow-hidden mt-4 mb-2">
                  <img
                    src={player.icon}
                    alt={player.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = `https://placehold.co/64x64/png?text=${index + 1}`;
                    }}
                  />
                </div>
                <span className="font-semibold text-slate-700 text-sm truncate w-full text-center px-1 mb-1">
                  {player.name}
                </span>
                <div className="text-3xl font-black text-indigo-600 bg-indigo-50 w-full text-center py-1 rounded-md">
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