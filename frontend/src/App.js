import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Routes, Route, Link } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Lobby from "./pages/Lobby";
import Room from "./pages/Room";
import JoinRoom from "./pages/JoinRoom";
import Match from "./pages/Match";
function App() {
    return (_jsxs("div", { className: "app-shell", children: [_jsxs("header", { children: [_jsx("h1", { children: "LudoVerse" }), _jsxs("nav", { children: [_jsx(Link, { to: "/", children: "Home" }), _jsx(Link, { to: "/login", children: "Login" }), _jsx(Link, { to: "/lobby", children: "Lobby" }), _jsx(Link, { to: "/join", children: "Join Room" })] })] }), _jsx("main", { children: _jsxs(Routes, { children: [_jsx(Route, { path: "/", element: _jsx(Home, {}) }), _jsx(Route, { path: "/login", element: _jsx(Login, {}) }), _jsx(Route, { path: "/lobby", element: _jsx(Lobby, {}) }), _jsx(Route, { path: "/join", element: _jsx(JoinRoom, {}) }), _jsx(Route, { path: "/room/:code", element: _jsx(Room, {}) }), _jsx(Route, { path: "/match/:code", element: _jsx(Match, {}) })] }) })] }));
}
export default App;
