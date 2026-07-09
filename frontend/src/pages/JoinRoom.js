import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
export default function JoinRoom() {
    const [code, setCode] = useState("");
    const navigate = useNavigate();
    return (_jsxs("section", { children: [_jsx("h2", { children: "Join Room" }), _jsx("input", { value: code, onChange: (event) => setCode(event.target.value), placeholder: "Enter room code" }), _jsx("button", { onClick: () => navigate(`/room/${code.trim().toUpperCase()}`), children: "Join" })] }));
}
