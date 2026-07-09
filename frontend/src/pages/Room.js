import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getRoomByCode, joinRoom } from "../api";
import { connectToRoom, getSocket, leaveRoom, startGame } from "../socket";
export default function Room() {
    const { code } = useParams();
    const [user, setUser] = useState(null);
    const [room, setRoom] = useState(null);
    const [joined, setJoined] = useState(false);
    const [error, setError] = useState(null);
    const navigate = useNavigate();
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
            .then(setRoom)
            .catch(() => setError("Failed to load room."));
    }, [code]);
    useEffect(() => {
        const socket = getSocket();
        const handlePlayerJoined = (event) => {
            if (!event || !event.userId || !event.username)
                return;
            setRoom((current) => {
                if (!current)
                    return current;
                const existing = current.players.some((player) => player.userId === event.userId);
                if (existing)
                    return current;
                return { ...current, players: [...current.players, { userId: event.userId, username: event.username }] };
            });
        };
        const handlePlayerLeft = (event) => {
            if (!event || !event.userId)
                return;
            setRoom((current) => {
                if (!current)
                    return current;
                return { ...current, players: current.players.filter((player) => player.userId !== event.userId) };
            });
        };
        const handleRoomUpdated = (updatedRoom) => {
            if (!updatedRoom)
                return;
            setRoom(updatedRoom);
        };
        const handleGameStarted = (payload) => {
            if (!payload || !payload.match || !payload.roomCode)
                return;
            setRoom((current) => (current ? { ...current, matchId: payload.match._id, status: "active" } : current));
            navigate(`/match/${payload.roomCode}`);
        };
        socket.on("playerJoined", handlePlayerJoined);
        socket.on("playerLeft", handlePlayerLeft);
        socket.on("roomUpdated", handleRoomUpdated);
        socket.on("gameStarted", handleGameStarted);
        return () => {
            socket.off("playerJoined", handlePlayerJoined);
            socket.off("playerLeft", handlePlayerLeft);
            socket.off("roomUpdated", handleRoomUpdated);
            socket.off("gameStarted", handleGameStarted);
        };
    }, [navigate]);
    async function handleJoinRoom() {
        if (!user || !room)
            return;
        const result = await joinRoom(room._id, user.id, user.displayName);
        if (result.roomCode) {
            setRoom(result);
            connectToRoom(result.roomCode, user.id, user.displayName);
            setJoined(true);
        }
        else {
            setError(result.message || "Unable to join room.");
        }
    }
    function handleLeave() {
        if (room && user) {
            leaveRoom(room._id, user.id);
            setJoined(false);
            setRoom((current) => {
                if (!current)
                    return current;
                return { ...current, players: current.players.filter((player) => player.userId !== user.id) };
            });
        }
    }
    function handleStartGame() {
        if (!room || !user)
            return;
        if (user.id !== room.ownerId)
            return;
        startGame(room._id);
    }
    if (!room) {
        return (_jsxs("section", { children: [_jsx("h2", { children: "Room" }), _jsxs("p", { children: ["Looking for room code: ", code] }), error && _jsx("p", { className: "error", children: error })] }));
    }
    return (_jsxs("section", { children: [_jsxs("h2", { children: ["Room ", room.roomCode] }), _jsxs("p", { children: ["Owner: ", room.ownerId] }), _jsxs("p", { children: ["Players: ", room.players.length] }), _jsx("ul", { children: room.players.map((player, index) => (_jsx("li", { children: player.username }, `${player.userId || "player"}-${index}`))) }), !joined ? (_jsx("button", { onClick: handleJoinRoom, children: "Join Room" })) : (_jsx("button", { onClick: handleLeave, children: "Leave Room" })), room?.ownerId === user?.id && !room?.matchId && (_jsx("button", { onClick: handleStartGame, children: "Start Match" })), room?.matchId && (_jsx("button", { onClick: () => navigate(`/match/${room.roomCode}`), children: "Open Match" })), error && _jsx("p", { className: "error", children: error })] }));
}
