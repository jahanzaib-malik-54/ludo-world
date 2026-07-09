import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Link } from "react-router-dom";
export default function Home() {
    return (_jsxs("section", { children: [_jsx("h2", { children: "Welcome to LudoVerse" }), _jsx("p", { children: "Cross-platform multiplayer Ludo with online rooms, friends, and AI." }), _jsx("div", { style: { marginTop: 16 }, children: _jsx(Link, { to: "/login", children: "Login as Guest" }) })] }));
}
