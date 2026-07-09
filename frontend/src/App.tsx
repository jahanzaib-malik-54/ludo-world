import { Routes, Route, Link } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Lobby from "./pages/Lobby";
import Room from "./pages/Room";
import JoinRoom from "./pages/JoinRoom";
import Match from "./pages/Match";

function App() {
  return (
    <div className="app-shell">
      <header>
        <h1>LudoVerse</h1>
        <nav>
          <Link to="/">Home</Link>
          <Link to="/login">Login</Link>
          <Link to="/lobby">Lobby</Link>
          <Link to="/join">Join Room</Link>
        </nav>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/lobby" element={<Lobby />} />
          <Route path="/join" element={<JoinRoom />} />
          <Route path="/room/:code" element={<Room />} />
          <Route path="/match/:code" element={<Match />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
