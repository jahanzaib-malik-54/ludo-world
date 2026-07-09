import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function JoinRoom() {
  const [code, setCode] = useState("");
  const navigate = useNavigate();

  return (
    <section>
      <h2>Join Room</h2>
      <input value={code} onChange={(event) => setCode(event.target.value)} placeholder="Enter room code" />
      <button onClick={() => navigate(`/room/${code.trim().toUpperCase()}`)}>Join</button>
    </section>
  );
}
