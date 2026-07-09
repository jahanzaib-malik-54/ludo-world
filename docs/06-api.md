# API Contracts

## Authentication
POST /api/auth/register
POST /api/auth/login
POST /api/auth/refresh
POST /api/auth/logout
GET /api/auth/me

## Users
GET /api/users/:id
PATCH /api/users/:id
GET /api/users/me/friends
POST /api/users/me/friends
POST /api/users/me/friends/:id/accept
DELETE /api/users/me/friends/:id

## Rooms
POST /api/rooms
GET /api/rooms/:id
POST /api/rooms/:id/join
POST /api/rooms/:id/leave
POST /api/rooms/:id/start
GET /api/rooms/search

## Matches
GET /api/matches/:id
GET /api/matches/me
POST /api/matches/:id/replay

## Leaderboards
GET /api/leaderboards/global
GET /api/leaderboards/friends

## Notifications
GET /api/notifications
PATCH /api/notifications/:id/read

## Admin
GET /api/admin/users
PATCH /api/admin/users/:id/ban
GET /api/admin/reports
POST /api/admin/notifications
