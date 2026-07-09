import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { guestLogin } from "../api";

export default function Login() {
  const [username, setUsername] = useState("");
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!username.trim()) return setError("Enter a username.");

    const result = await guestLogin(username.trim());
    if (result.accessToken) {
      localStorage.setItem("ludo-token", result.accessToken);
      localStorage.setItem("ludo-user", JSON.stringify(result.user));
      navigate("/lobby");
    } else {
      setError(result.message || "Login failed.");
    }
  }

  return (
    <section>
      <h2>Guest Login</h2>
      <form onSubmit={handleSubmit}>
        <label>
          Username
          <input value={username} onChange={(event) => setUsername(event.target.value)} placeholder="Player123" />
        </label>
        {error && <p className="error">{error}</p>}
        <button type="submit">Enter Lobby</button>
      </form>
    </section>
  );
}
