import { Link } from "react-router-dom";

export default function Home() {
  return (
    <section>
      <h2>Welcome to LudoVerse</h2>
      <p>Cross-platform multiplayer Ludo with online rooms, friends, and AI.</p>
      <div style={{ marginTop: 16 }}>
        <Link to="/login">Login as Guest</Link>
      </div>
    </section>
  );
}
