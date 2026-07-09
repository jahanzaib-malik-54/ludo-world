import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { createRoom } from "../api";

interface User {
  id: string;
  username: string;
  displayName: string;
}

export default function Lobby() {
  const [user, setUser] = useState<User | null>(null);
  const [room, setRoom] = useState<any>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const storedUser = localStorage.getItem("ludo-user");
    if (!storedUser) {
      navigate("/login");
      return;
    }
    setUser(JSON.parse(storedUser));
  }, [navigate]);

  async function handleCreateRoom() {
    if (!user) return;
    const newRoom = await createRoom(user.id, user.displayName);
    if (newRoom?.roomCode) {
      setRoom(newRoom);
    }
  }

  return (
    <section>
      <h2>Lobby</h2>
      <p>Welcome, {user?.displayName || "player"}.</p>
      <button onClick={handleCreateRoom}>Create Room</button>
      {room && (
        <div>
          <h3>Room Created</h3>
          <p>Code: {room.roomCode}</p>
          <p>Players: {room.players.length}</p>
          <button onClick={() => navigate(`/room/${room.roomCode}`)}>Open Room</button>
          <button onClick={() => navigate(`/match/${room.roomCode}`)}>Go to Match</button>
        </div>
      )}
    </section>
  );
}
