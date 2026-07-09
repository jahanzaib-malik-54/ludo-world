const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4000/api";
function getAuthToken() {
    return localStorage.getItem("ludo-token");
}
function authHeaders() {
    const token = getAuthToken();
    return {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
}
export async function guestLogin(username) {
    const response = await fetch(`${API_BASE}/auth/guest`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username }),
    });
    return response.json();
}
export async function createRoom(ownerId, ownerName) {
    const response = await fetch(`${API_BASE}/rooms`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({ ownerId, ownerName }),
    });
    return response.json();
}
export async function getRoomByCode(code) {
    const response = await fetch(`${API_BASE}/rooms/code/${code}`);
    return response.json();
}
export async function joinRoom(roomId, userId, username) {
    const response = await fetch(`${API_BASE}/rooms/${roomId}/join`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, username }),
    });
    return response.json();
}
