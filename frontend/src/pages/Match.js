import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getRoomByCode } from "../api";
import { endTurn, getSocket, moveToken, rollDice } from "../socket";
const playerColors = ["#f87171", "#34d399", "#fbbf24", "#60a5fa"];
function getTokenCounts(tokens) {
    return tokens.reduce((counts, token) => {
        counts[token] = (counts[token] || 0) + 1;
        return counts;
    }, {});
}
export default function Match() {
    const { code } = useParams();
    const [user, setUser] = useState(null);
    const [room, setRoom] = useState(null);
    const [match, setMatch] = useState(null);
    const [gameState, setGameState] = useState(null);
    const [selectedToken, setSelectedToken] = useState(0);
    const [error, setError] = useState(null);
    const navigate = useNavigate();
    const currentPlayer = useMemo(() => {
        if (!gameState || !user)
            return null;
        return gameState.players.find((player) => player.userId === user.id) ?? null;
    }, [gameState, user]);
    const isUserTurn = useMemo(() => {
        return user != null && gameState?.players?.[gameState.turnIndex]?.userId === user.id;
    }, [gameState, user]);
    const activePlayerLabel = useMemo(() => {
        if (!gameState)
            return "Waiting for match";
        const player = gameState.players[gameState.turnIndex];
        if (!player)
            return "Waiting for match";
        return player.userId === user?.id ? "Your turn" : `Player ${gameState.turnIndex + 1}'s turn`;
    }, [gameState, user?.id]);
    const recentMoves = useMemo(() => {
        if (!match?.moves)
            return [];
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
        if (!code)
            return;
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
        const handleDiceRolled = ({ dice }) => {
            setGameState((current) => (current ? { ...current, lastDice: dice } : current));
        };
        const handleMoveMade = ({ move, gameState: updatedGameState }) => {
            if (!updatedGameState)
                return;
            setGameState(updatedGameState);
            setMatch((current) => {
                if (!current)
                    return current;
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
        const handleGameStateUpdate = ({ gameState: updatedGameState }) => {
            if (!updatedGameState)
                return;
            setGameState(updatedGameState);
        };
        const handleGameEnded = ({ winnerIds, gameState: updatedGameState }) => {
            if (updatedGameState) {
                setGameState(updatedGameState);
            }
            setError(`Game ended. Winner(s): ${winnerIds?.join(", ")}`);
        };
        const handleGameStarted = ({ match: matchData, roomCode: startedRoomCode }) => {
            if (!matchData)
                return;
            setMatch(matchData);
            setGameState(matchData.gameState);
            setRoom((current) => (current && current.roomCode === startedRoomCode ? { ...current, matchId: matchData._id } : current));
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
        if (!room?.matchId || !isUserTurn)
            return;
        rollDice(room.matchId, 1);
    }
    function handleMove() {
        if (!room?.matchId || !user || !gameState || !isUserTurn || !gameState.lastDice)
            return;
        moveToken(room.matchId, { playerId: user.id, tokenIndex: selectedToken, dice: gameState.lastDice });
    }
    function handleEndTurn() {
        if (!room?.matchId || !user || !gameState || !isUserTurn)
            return;
        endTurn(room.matchId, user.id);
    }
    if (!room) {
        return (_jsxs("section", { children: [_jsx("h2", { children: "Match" }), _jsx("p", { children: "Loading room... " }), error && _jsx("p", { className: "error", children: error })] }));
    }
    return (_jsxs("section", { children: [_jsxs("h2", { children: ["Match for room ", room.roomCode] }), _jsxs("p", { children: ["Match ID: ", room.matchId || "Not started"] }), !room.matchId && _jsx("p", { children: "Waiting for the room owner to start the match." }), gameState ? (_jsxs(_Fragment, { children: [_jsxs("p", { children: [_jsx("strong", { children: "Status:" }), " ", activePlayerLabel] }), _jsxs("p", { children: [_jsx("strong", { children: "Dice:" }), " ", gameState.lastDice?.join(" + ") || "Not rolled"] }), _jsxs("p", { children: [_jsx("strong", { children: "Next action:" }), " ", isUserTurn ? (gameState.lastDice ? "Choose a token and move" : "Roll the dice") : "Wait for the active player"] }), _jsxs("div", { className: "match-board", children: [_jsx("h3", { children: "Board View" }), gameState.players.map((player, index) => {
                                const counts = getTokenCounts(player.tokens);
                                return (_jsxs("div", { className: "player-track-card", children: [_jsxs("div", { className: "player-track-header", children: [_jsxs("span", { className: "player-track-name", style: { color: playerColors[index % playerColors.length] }, children: ["Player ", index + 1] }), _jsx("span", { children: player.finished ? "Finished" : "In play" })] }), _jsx("div", { className: "token-track", children: Array.from({ length: 58 }, (_, cellIndex) => {
                                                const count = counts[cellIndex] || 0;
                                                return (_jsx("div", { className: `token-track-cell ${count > 0 ? "occupied" : ""}`, style: {
                                                        backgroundColor: count > 0 ? playerColors[index % playerColors.length] : undefined,
                                                    }, children: count > 0 ? count : "" }, `${player.userId}-${cellIndex}`));
                                            }) })] }, `${player.userId}-${index}`));
                            })] }), _jsxs("div", { className: "action-card", children: [_jsxs("div", { className: "action-card-header", children: [_jsx("h3", { children: "Turn Actions" }), _jsx("span", { className: `turn-pill ${isUserTurn ? "your-turn" : "waiting"}`, children: isUserTurn ? "Your turn" : "Waiting" })] }), _jsxs("div", { className: "action-buttons", children: [_jsx("button", { onClick: handleRollDice, disabled: !isUserTurn, children: "Roll Dice" }), isUserTurn && gameState.lastDice && (_jsx("button", { onClick: handleEndTurn, type: "button", children: "End Turn" }))] })] }), _jsxs("div", { className: "move-history-card", children: [_jsx("h3", { children: "Recent Moves" }), recentMoves.length > 0 ? (_jsx("ul", { className: "move-history-list", children: recentMoves.map((move, index) => (_jsxs("li", { children: [move?.playerId === user?.id ? "You" : `Player ${index + 1}`, " moved token ", Number(move?.tokenId?.split("-")?.pop() || 1), " with ", move?.dice?.join(" + ") || "a roll"] }, `${move?.tokenId || "move"}-${move?.createdAt || index}`))) })) : (_jsx("p", { children: "No moves yet. Roll the dice to start the match." }))] }), isUserTurn && gameState.lastDice && (_jsxs("div", { children: [_jsx("h3", { children: "Move a Token" }), _jsx("label", { htmlFor: "token-select", className: "sr-only", children: "Choose token to move" }), _jsx("select", { id: "token-select", value: selectedToken, onChange: (event) => setSelectedToken(Number(event.target.value)), children: currentPlayer?.tokens.map((token, index) => (_jsxs("option", { value: index, children: ["Token ", index + 1, " (", token, ")"] }, index))) }), _jsx("button", { onClick: handleMove, children: "Move Token" }), _jsx("button", { onClick: handleEndTurn, type: "button", children: "End Turn" })] }))] })) : (_jsx("p", { children: "Waiting for match to begin..." }))] }));
}
