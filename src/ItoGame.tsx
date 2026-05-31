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
  originalIndex: number;
}

const AVAILABLE_ICONS = [
  "/icons/astro.png",
  "/icons/toro.png",
  "/icons/crash.png",
  "/icons/piposaru.png",
  "/icons/aloy.png",
  "/icons/kratos.png",
  "/icons/ratchet.png",
];

export default function ItoGame() {
  const [isMounted, setIsMounted] = useState<boolean>(false);
  const [phase, setPhase] = useState<Phase>("setup");
  const [playerCount, setPlayerCount] = useState<number>(5);
  const [playerNames, setPlayerNames] = useState<string[]>(Array(5).fill(""));
  const [players, setPlayers] = useState<Player[]>([]);
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState<number>(0);
  const [isRevealed, setIsRevealed] = useState<boolean>(false);
  const [confirmAction, setConfirmAction] = useState<{ execute: () => void } | null>(null);
  const [confirmMessage, setConfirmMessage] = useState<string>("");

  const [showRecallModal, setShowRecallModal] = useState<boolean>(false);
  const [recallSelectedPlayerId, setRecallSelectedPlayerId] = useState<string | null>(null);
  const [isRecallRevealed, setIsRecallRevealed] = useState<boolean>(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const handleCountChange = (count: number) => {
    setPlayerCount(count);
    setPlayerNames((prev) => {
      const newNames = Array(count).fill("");
      for (let i = 0; i < Math.min(prev.length, count); i++) {
        newNames[i] = prev[i];
      }
      return newNames;
    });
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
      originalIndex: i,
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

  const prevPlayer = () => {
    setIsRevealed(false);
    if (currentPlayerIndex > 0) {
      setCurrentPlayerIndex(currentPlayerIndex - 1);
    } else {
      resetToSetup();
    }
  };

  const showResult = () => {
    setPhase("result");
  };

  const resetToSetup = () => {
    setPhase("setup");
  };

  const requestAction = (action: () => void, message: string) => {
    setConfirmMessage(message);
    setConfirmAction({ execute: action });
  };

  const handleOnDragEnd = (result: DropResult) => {
    if (!result.destination) return;

    const items = Array.from(players);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    setPlayers(items);
  };

  const closeRecallModal = () => {
    setShowRecallModal(false);
    setRecallSelectedPlayerId(null);
    setIsRecallRevealed(false);
  };

  const sortedPlayers = [...players].sort((a, b) => a.secretNum - b.secretNum);
  const isPerfect = players.length > 0 && players.every((p, i) => p.id === sortedPlayers[i].id);

  if (!isMounted) {
    return null;
  }

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-2xl shadow-xl relative">
      {confirmAction && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl p-6 max-w-sm w-full text-center">
            <h3 className="text-xl font-bold text-slate-800 mb-6 whitespace-pre-wrap">{confirmMessage}</h3>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                className="flex-1 py-3 bg-slate-200 text-slate-700 font-bold rounded-lg shadow hover:bg-slate-300 transition"
              >
                キャンセル
              </button>
              <button
                type="button"
                onClick={() => {
                  confirmAction.execute();
                  setConfirmAction(null);
                }}
                className="flex-1 py-3 bg-indigo-600 text-white font-bold rounded-lg shadow hover:bg-indigo-700 transition"
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}

      {showRecallModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl p-6 max-w-sm w-full text-center">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-slate-800">番号の確認</h3>
              <button
                type="button"
                onClick={closeRecallModal}
                className="text-slate-400 hover:text-slate-600 font-bold text-xl"
              >
                ✕
              </button>
            </div>

            {!recallSelectedPlayerId ? (
              <div className="space-y-3">
                <p className="text-sm text-slate-500 mb-4">誰の番号を確認しますか？</p>
                {[...players]
                  .sort((a, b) => a.originalIndex - b.originalIndex)
                  .map((p) => (
                    <button
                      key={`recall-select-${p.id}`}
                      type="button"
                      onClick={() => setRecallSelectedPlayerId(p.id)}
                      className="w-full py-3 px-4 border border-slate-200 rounded-lg flex items-center gap-3 hover:bg-slate-50 transition"
                    >
                      <img
                        src={p.icon}
                        alt="icon"
                        className="w-8 h-8 rounded-full border border-slate-200 object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = `https://placehold.co/64x64/png?text=Icon`;
                        }}
                      />
                      <span className="font-bold text-slate-700">{p.name}</span>
                    </button>
                  ))}
              </div>
            ) : (
              <div>
                {(() => {
                  const p = players.find((x) => x.id === recallSelectedPlayerId);
                  if (!p) return null;
                  return (
                    <div className="py-4">
                      <div className="mb-6 flex flex-col items-center">
                        <img
                          src={p.icon}
                          alt="icon"
                          className="w-16 h-16 rounded-full border-2 border-indigo-100 mb-2 object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = `https://placehold.co/64x64/png?text=Icon`;
                          }}
                        />
                        <span className="font-bold text-slate-700 text-lg">{p.name}</span>
                      </div>

                      <div
                        onPointerDown={() => setIsRecallRevealed(true)}
                        onPointerUp={() => setIsRecallRevealed(false)}
                        onPointerLeave={() => setIsRecallRevealed(false)}
                        className="w-full h-40 bg-slate-50 border-4 border-dashed border-indigo-200 hover:border-indigo-300 rounded-2xl flex flex-col items-center justify-center cursor-pointer select-none active:bg-indigo-50 transition-colors mb-6"
                      >
                        {isRecallRevealed ? (
                          <div className="text-7xl font-black text-indigo-600 animate-fade-in">
                            {p.secretNum}
                          </div>
                        ) : (
                          <div className="text-indigo-400 font-bold">
                            Press & Hold to Reveal
                          </div>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setRecallSelectedPlayerId(null);
                          setIsRecallRevealed(false);
                        }}
                        className="text-sm text-slate-500 hover:text-slate-700 underline"
                      >
                        別の人を選ぶ
                      </button>
                    </div>
                  );
                })()}
              </div>
            )}
          </div>
        </div>
      )}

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
              Number of Players (3-7)
            </label>
            <div className="flex gap-2">
              {[3, 4, 5, 6, 7].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => handleCountChange(num)}
                  className={`flex-1 py-3 rounded-xl border-2 font-bold text-base sm:text-lg transition-all ${playerCount === num
                      ? "border-indigo-600 bg-indigo-50 text-indigo-700 shadow-md"
                      : "border-slate-200 text-slate-500 hover:border-indigo-300 hover:bg-indigo-50/50"
                    }`}
                >
                  {num}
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

          <div className="flex flex-col gap-3">
            <button
              type="button"
              onClick={() => {
                if (currentPlayerIndex === players.length - 1) {
                  requestAction(nextPlayer, "全員が数字を確認しましたか？\nディスカッションへ進みます");
                } else {
                  nextPlayer();
                }
              }}
              className="w-full py-4 bg-slate-800 text-white font-bold text-xl rounded-xl shadow hover:bg-slate-900 transition"
            >
              {currentPlayerIndex === players.length - 1 ? "ディスカッションへ" : "次の人へ"}
            </button>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => {
                  if (currentPlayerIndex === 0) {
                    requestAction(resetToSetup, "グループ入力に戻りますか？\n進行中のゲームは破棄されます");
                  } else {
                    prevPlayer();
                  }
                }}
                className="flex-1 py-3 bg-slate-200 text-slate-700 font-bold rounded-xl shadow hover:bg-slate-300 transition text-sm sm:text-base"
              >
                {currentPlayerIndex === 0 ? "グループ入力に戻る" : "前の人に戻る"}
              </button>
              <button
                type="button"
                onClick={() => requestAction(startGame, "カードを配り直しますか？\n進行中のゲームは破棄されます")}
                className="flex-1 py-3 bg-slate-200 text-slate-700 font-bold rounded-xl shadow hover:bg-slate-300 transition text-sm sm:text-base"
              >
                同じメンバーで配り直す
              </button>
            </div>
          </div>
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

          <div className="flex flex-col gap-3 mt-8">
            <button
              type="button"
              onClick={() => setShowRecallModal(true)}
              className="w-full py-3 bg-indigo-100 text-indigo-700 font-bold rounded-xl shadow hover:bg-indigo-200 transition"
            >
              こっそり番号を確認する
            </button>
            <button
              type="button"
              onClick={() => requestAction(showResult, "本当に結果を発表しますか？")}
              className="w-full py-4 bg-green-600 text-white font-bold text-xl rounded-xl shadow hover:bg-green-700 transition"
            >
              結果を発表する
            </button>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => requestAction(resetToSetup, "グループ入力に戻りますか？\n進行中のゲームは破棄されます")}
                className="flex-1 py-3 bg-slate-200 text-slate-700 font-bold rounded-xl shadow hover:bg-slate-300 transition text-sm sm:text-base"
              >
                グループ入力に戻る
              </button>
              <button
                type="button"
                onClick={() => requestAction(startGame, "カードを配り直しますか？\n進行中のゲームは破棄されます")}
                className="flex-1 py-3 bg-slate-200 text-slate-700 font-bold rounded-xl shadow hover:bg-slate-300 transition text-sm sm:text-base"
              >
                同じメンバーで配り直す
              </button>
            </div>
          </div>
        </div>
      )}

      {phase === "result" && (
        <div className="space-y-8">
          <div className="text-center">
            <h1 className={`text-4xl font-black mb-2 ${isPerfect ? "text-green-600" : "text-slate-800"}`}>
              {isPerfect ? "Perfect!" : "Results"}
            </h1>
          </div>

          <div>
            <h2 className="text-xl font-bold text-slate-700 mb-4 text-center">Correct Order</h2>
            <div className="flex gap-4 overflow-x-auto py-4 px-2 justify-center">
              {sortedPlayers.map((player, index) => (
                <div
                  key={`correct-${player.id}`}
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
          </div>

          <div>
            <h2 className="text-xl font-bold text-slate-700 mb-4 text-center">Your Answer</h2>
            <div className="flex gap-4 overflow-x-auto py-4 px-2 justify-center">
              {players.map((player, index) => {
                const isCorrect = player.id === sortedPlayers[index].id;
                const borderColor = isCorrect ? "border-green-400" : "border-red-400";
                const bgColor = isCorrect ? "bg-green-50" : "bg-red-50";
                const textColor = isCorrect ? "text-green-700" : "text-red-700";

                return (
                  <div
                    key={`answer-${player.id}`}
                    className={`flex-shrink-0 w-28 h-40 bg-white rounded-xl shadow-md flex flex-col items-center p-2 border-4 ${borderColor} relative`}
                  >
                    <div className="absolute top-2 left-2 text-xs font-bold text-slate-400">
                      #{index + 1}
                    </div>
                    <div className={`w-12 h-12 rounded-full border-2 ${borderColor} overflow-hidden mt-4 mb-2`}>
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
                    <div className={`text-3xl font-black ${textColor} ${bgColor} w-full text-center py-1 rounded-md`}>
                      {player.secretNum}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-8">
            <button
              type="button"
              onClick={() => requestAction(startGame, "次のゲームへ進みますか？")}
              className="w-full py-4 bg-slate-800 text-white font-bold text-xl rounded-xl shadow hover:bg-slate-900 transition"
            >
              次のゲームへ
            </button>
          </div>
        </div>
      )}
    </div>
  );
}