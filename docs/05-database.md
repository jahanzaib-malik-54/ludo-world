# Database Schema

## Users
- _id
- email
- username
- displayName
- avatar
- authProviders
- createdAt
- stats
- friends
- blockedUsers
- settings

## Rooms
- _id
- roomCode
- ownerId
- status
- settings
- players
- spectators
- createdAt
- matchId

## Matches
- _id
- roomId
- players
- teams
- gameState
- moves
- winner
- startedAt
- endedAt
- replay

## Leaderboards
- userId
- rank
- rating
- season

## Notifications
- userId
- type
- payload
- createdAt
- read

## Friend Requests
- fromUserId
- toUserId
- status
- createdAt

## Admin
- reports
- bans
- actions
