# System Architecture

## Architecture Overview

Clients
├── Web
├── Android
├── iOS
└── Desktop
        │
        ▼
API Gateway
        │
        ▼
Node.js + Express
        │
        ├── Authentication
        ├── Matchmaking
        ├── Game Engine
        ├── Notifications
        ├── Chat
        ├── Friends
        └── Admin
        │
        ▼
Socket.IO (real-time)
        │
        ▼
Redis (rooms, sessions, pub/sub)
        │
        ▼
MongoDB (persistent data)

## Key Principles
- Server-authoritative game logic.
- Client sends only actions; server validates and broadcasts state.
- Redis for transient room state, locks, and pub/sub.
- MongoDB for persistent users, matches, leaderboards.

## Services
- Authentication service
- Game room service
- Matchmaking service
- Chat and presence service
- Notification service
- Admin service
