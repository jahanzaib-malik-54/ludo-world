import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getRoomByCode, joinRoom } from "../api";
import { connectToRoom, getSocket, leaveRoom, startGame } from "../socket";

interface User {
  id: string;
  username: string;
  displayName: string;
}

export default function Room() {
  const { code } = useParams();
  const [user, setUser] = useState<User | null>(null);
  const [room, setRoom] = useState<any>(null);
  const [joined, setJoined] = useState(false);
  const [error, setError] = useState<string | null>(null);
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
    if (!code) return;
    getRoomByCode(code)
      .then(setRoom)
      .catch(() => setError("Failed to load room."));
  }, [code]);

  useEffect(() => {
    const socket = getSocket();
    const handlePlayerJoined = (event: any) => {
      if (!event || !event.userId || !event.username) return;
      setRoom((current: any) => {
        if (!current) return current;
        const existing = current.players.some((player: any) => player.userId === event.userId);
        if (existing) return current;
        return { ...current, players: [...current.players, { userId: event.userId, username: event.username }] };
      });
    };

    const handlePlayerLeft = (event: any) => {
      if (!event || !event.userId) return;
      setRoom((current: any) => {
        if (!current) return current;
        return { ...current, players: current.players.filter((player: any) => player.userId !== event.userId) };
      });
    };

    const handleRoomUpdated = (updatedRoom: any) => {
      if (!updatedRoom) return;
      setRoom(updatedRoom);
    };

    const handleGameStarted = (payload: any) => {
      if (!payload || !payload.match || !payload.roomCode) return;
      setRoom((current: any) => (current ? { ...current, matchId: payload.match._id, status: "active" } : current));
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
    if (!user || !room) return;
    const result = await joinRoom(room._id, user.id, user.displayName);
    if (result.roomCode) {
      setRoom(result);
      connectToRoom(result.roomCode, user.id, user.displayName);
      setJoined(true);
    } else {
      setError(result.message || "Unable to join room.");
    }
  }

  function handleLeave() {
    if (room && user) {
      leaveRoom(room._id, user.id);
      setJoined(false);
      setRoom((current: any) => {
        if (!current) return current;
        return { ...current, players: current.players.filter((player: any) => player.userId !== user.id) };
      });
    }
  }

  function handleStartGame() {
    if (!room || !user) return;
    if (user.id !== room.ownerId) return;
    startGame(room._id);
  }

  if (!room) {
    return (
      <section>
        <h2>Room</h2>
        <p>Looking for room code: {code}</p>
        {error && <p className="error">{error}</p>}
      </section>
    );
  }

  return (
    <section>
      <h2>Room {room.roomCode}</h2>
      <p>Owner: {room.ownerId}</p>
      <p>Players: {room.players.length}</p>
      <ul>
        {room.players.map((player: any, index: number) => (
          <li key={`${player.userId || "player"}-${index}`}>{player.username}</li>
        ))}
      </ul>
      {!joined ? (
        <button onClick={handleJoinRoom}>Join Room</button>
      ) : (
        <button onClick={handleLeave}>Leave Room</button>
      )}
      {room?.ownerId === user?.id && !room?.matchId && (
        <button onClick={handleStartGame}>Start Match</button>
      )}
      {room?.matchId && (
        <button onClick={() => navigate(`/match/${room.roomCode}`)}>Open Match</button>
      )}
      {error && <p className="error">{error}</p>}
    </section>
  );
}
