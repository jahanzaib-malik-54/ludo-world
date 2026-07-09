import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { guestLogin } from "../api";
export default function Login() {
    const [username, setUsername] = useState("");
    const [error, setError] = useState(null);
    const navigate = useNavigate();
    async function handleSubmit(event) {
        event.preventDefault();
        if (!username.trim())
            return setError("Enter a username.");
        const result = await guestLogin(username.trim());
        if (result.accessToken) {
            localStorage.setItem("ludo-token", result.accessToken);
            localStorage.setItem("ludo-user", JSON.stringify(result.user));
            navigate("/lobby");
        }
        else {
            setError(result.message || "Login failed.");
        }
    }
    return (_jsxs("section", { children: [_jsx("h2", { children: "Guest Login" }), _jsxs("form", { onSubmit: handleSubmit, children: [_jsxs("label", { children: ["Username", _jsx("input", { value: username, onChange: (event) => setUsername(event.target.value), placeholder: "Player123" })] }), error && _jsx("p", { className: "error", children: error }), _jsx("button", { type: "submit", children: "Enter Lobby" })] })] }));
}
