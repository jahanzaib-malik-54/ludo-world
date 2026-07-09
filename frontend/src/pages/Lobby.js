import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { createRoom } from "../api";
export default function Lobby() {
    const [user, setUser] = useState(null);
    const [room, setRoom] = useState(null);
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
        if (!user)
            return;
        const newRoom = await createRoom(user.id, user.displayName);
        if (newRoom?.roomCode) {
            setRoom(newRoom);
        }
    }
    return (_jsxs("section", { children: [_jsx("h2", { children: "Lobby" }), _jsxs("p", { children: ["Welcome, ", user?.displayName || "player", "."] }), _jsx("button", { onClick: handleCreateRoom, children: "Create Room" }), room && (_jsxs("div", { children: [_jsx("h3", { children: "Room Created" }), _jsxs("p", { children: ["Code: ", room.roomCode] }), _jsxs("p", { children: ["Players: ", room.players.length] }), _jsx("button", { onClick: () => navigate(`/room/${room.roomCode}`), children: "Open Room" }), _jsx("button", { onClick: () => navigate(`/match/${room.roomCode}`), children: "Go to Match" })] }))] }));
}
