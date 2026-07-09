import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getRoomByCode } from "../api";
import { endTurn, getSocket, moveToken, rollDice } from "../socket";

interface User {
  id: string;
  username: string;
  displayName: string;
}

interface GameState {
  turnIndex: number;
  players: Array<{ userId: string; tokens: number[]; finished: boolean }>;
  lastDice: number[] | null;
}

const playerColors = ["#f87171", "#34d399", "#fbbf24", "#60a5fa"];

function getTokenCounts(tokens: number[]) {
  return tokens.reduce<Record<number, number>>((counts, token) => {
    counts[token] = (counts[token] || 0) + 1;
    return counts;
  }, {});
}

export default function Match() {
  const { code } = useParams();
  const [user, setUser] = useState<User | null>(null);
  const [room, setRoom] = useState<any>(null);
  const [match, setMatch] = useState<any>(null);
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [selectedToken, setSelectedToken] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const currentPlayer = useMemo(() => {
    if (!gameState || !user) return null;
    return gameState.players.find((player) => player.userId === user.id) ?? null;
  }, [gameState, user]);

  const isUserTurn = useMemo(() => {
    return user != null && gameState?.players?.[gameState.turnIndex]?.userId === user.id;
  }, [gameState, user]);

  const activePlayerLabel = useMemo(() => {
    if (!gameState) return "Waiting for match";
    const player = gameState.players[gameState.turnIndex];
    if (!player) return "Waiting for match";
    return player.userId === user?.id ? "Your turn" : `Player ${gameState.turnIndex + 1}'s turn`;
  }, [gameState, user?.id]);

  const recentMoves = useMemo(() => {
    if (!match?.moves) return [];
    return [...match.moves].slice(-6).reverse();
  }, [match?.moves]);

  useEffect(() => {
    const storedUser = localStorage.getItem("ludo-user");
    if (!storedUser) {
      navigate("/login");
      return;
    }
    setUser(JSON.parse(storedUser));
  }, [navigate]);

  useEffect(() => {
    if (!code) return;
    getRoomByCode(code)
      .then((roomData) => {
        setRoom(roomData);
        if (roomData.matchId) {
          fetch(`http://localhost:4000/api/matches/${roomData.matchId}`)
            .then((response) => response.json())
            .then((matchData) => {
              setMatch(matchData);
              setGameState(matchData.gameState);
            });
        }
      })
      .catch(() => setError("Failed to load room."));
  }, [code]);

  useEffect(() => {
    const socket = getSocket();
    if (room?.matchId) {
      socket.emit("joinMatch", { matchId: room.matchId });
    }

    const handleDiceRolled = ({ dice }: any) => {
      setGameState((current) => (current ? { ...current, lastDice: dice } : current));
    };

    const handleMoveMade = ({ move, gameState: updatedGameState }: any) => {
      if (!updatedGameState) return;
      setGameState(updatedGameState);
      setMatch((current: any) => {
        if (!current) return current;
        return {
          ...current,
          moves: [
            ...(current.moves || []),
            {
              playerId: move?.playerId,
              tokenId: `token-${move?.tokenIndex + 1}`,
              from: null,
              to: null,
              dice: move?.dice || [],
              createdAt: new Date().toISOString(),
            },
          ],
        };
      });
    };

    const handleGameStateUpdate = ({ gameState: updatedGameState }: any) => {
      if (!updatedGameState) return;
      setGameState(updatedGameState);
    };

    const handleGameEnded = ({ winnerIds, gameState: updatedGameState }: any) => {
      if (updatedGameState) {
        setGameState(updatedGameState);
      }
      setError(`Game ended. Winner(s): ${winnerIds?.join(", ")}`);
    };

    const handleGameStarted = ({ match: matchData, roomCode: startedRoomCode }: any) => {
      if (!matchData) return;
      setMatch(matchData);
      setGameState(matchData.gameState);
      setRoom((current: any) => (current && current.roomCode === startedRoomCode ? { ...current, matchId: matchData._id } : current));
    };

    socket.on("diceRolled", handleDiceRolled);
    socket.on("moveMade", handleMoveMade);
    socket.on("gameStateUpdate", handleGameStateUpdate);
    socket.on("gameEnded", handleGameEnded);
    socket.on("gameStarted", handleGameStarted);

    return () => {
      socket.off("diceRolled", handleDiceRolled);
      socket.off("moveMade", handleMoveMade);
      socket.off("gameStateUpdate", handleGameStateUpdate);
      socket.off("gameEnded", handleGameEnded);
      socket.off("gameStarted", handleGameStarted);
    };
  }, [room?.matchId]);

  function handleRollDice() {
    if (!room?.matchId || !isUserTurn) return;
    rollDice(room.matchId, 1);
  }

  function handleMove() {
    if (!room?.matchId || !user || !gameState || !isUserTurn || !gameState.lastDice) return;
    moveToken(room.matchId, { playerId: user.id, tokenIndex: selectedToken, dice: gameState.lastDice });
  }

  function handleEndTurn() {
    if (!room?.matchId || !user || !gameState || !isUserTurn) return;
    endTurn(room.matchId, user.id);
  }

  if (!room) {
    return (
      <section>
        <h2>Match</h2>
        <p>Loading room... </p>
        {error && <p className="error">{error}</p>}
      </section>
    );
  }

  return (
    <section>
      <h2>Match for room {room.roomCode}</h2>
      <p>Match ID: {room.matchId || "Not started"}</p>
      {!room.matchId && <p>Waiting for the room owner to start the match.</p>}
      {gameState ? (
        <>
          <p><strong>Status:</strong> {activePlayerLabel}</p>
          <p><strong>Dice:</strong> {gameState.lastDice?.join(" + ") || "Not rolled"}</p>
          <p><strong>Next action:</strong> {isUserTurn ? (gameState.lastDice ? "Choose a token and move" : "Roll the dice") : "Wait for the active player"}</p>
          <div className="match-board">
            <h3>Board View</h3>
            {gameState.players.map((player, index) => {
              const counts = getTokenCounts(player.tokens);
              return (
                <div key={`${player.userId}-${index}`} className="player-track-card">
                  <div className="player-track-header">
                    <span className="player-track-name" style={{ color: playerColors[index % playerColors.length] }}>
                      Player {index + 1}
                    </span>
                    <span>{player.finished ? "Finished" : "In play"}</span>
                  </div>
                  <div className="token-track">
                    {Array.from({ length: 58 }, (_, cellIndex) => {
                      const count = counts[cellIndex] || 0;
                      return (
                        <div
                          key={`${player.userId}-${cellIndex}`}
                          className={`token-track-cell ${count > 0 ? "occupied" : ""}`}
                          style={{
                            backgroundColor: count > 0 ? playerColors[index % playerColors.length] : undefined,
                          }}
                        >
                          {count > 0 ? count : ""}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="action-card">
            <div className="action-card-header">
              <h3>Turn Actions</h3>
              <span className={`turn-pill ${isUserTurn ? "your-turn" : "waiting"}`}>{isUserTurn ? "Your turn" : "Waiting"}</span>
            </div>
            <div className="action-buttons">
              <button onClick={handleRollDice} disabled={!isUserTurn}>
                Roll Dice
              </button>
              {isUserTurn && gameState.lastDice && (
                <button onClick={handleEndTurn} type="button">
                  End Turn
                </button>
              )}
            </div>
          </div>
          <div className="move-history-card">
            <h3>Recent Moves</h3>
            {recentMoves.length > 0 ? (
              <ul className="move-history-list">
                {recentMoves.map((move: any, index: number) => (
                  <li key={`${move?.tokenId || "move"}-${move?.createdAt || index}`}>
                    {move?.playerId === user?.id ? "You" : `Player ${index + 1}`} moved token {Number(move?.tokenId?.split("-")?.pop() || 1)} with {move?.dice?.join(" + ") || "a roll"}
                  </li>
                ))}
              </ul>
            ) : (
              <p>No moves yet. Roll the dice to start the match.</p>
            )}
          </div>
          {isUserTurn && gameState.lastDice && (
            <div className="move-panel">
              <h3>Move a Token</h3>
              <p className="move-hint">
                Choose a token that can move with the current roll of {gameState.lastDice.join(" + ")}.
              </p>
              <label htmlFor="token-select" className="sr-only">
                Choose token to move
              </label>
              <select
                id="token-select"
                value={selectedToken}
                onChange={(event) => setSelectedToken(Number(event.target.value))}
              >
                {currentPlayer?.tokens.map((token, index) => (
                  <option key={index} value={index}>
                    Token {index + 1} ({token})
                  </option>
                ))}
              </select>
              <div className="action-buttons">
                <button onClick={handleMove}>Move Token</button>
                <button onClick={handleEndTurn} type="button">
                  End Turn
                </button>
              </div>
            </div>
          )}
        </>
      ) : (
        <p>Waiting for match to begin...</p>
      )}
    </section>
  );
}
