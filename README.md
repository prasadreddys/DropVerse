# DropVerse

A full-stack task-based reward platform similar to airdrop farming sites.

## Features

- **Web3 Wallet Integration**: Connect MetaMask or other Web3 wallets
- User registration and login with JWT
- Dashboard with balance and activity
- Referral system with rewards
- **X (Twitter) Tasks**: Social media tasks including follow, like, retweet, and post actions
- Task submission with admin approval
- Rewards and transaction history
- Withdrawal requests to connected wallet (simulated USDT)
- Admin panel for managing tasks, submissions, users, and withdrawals

## Tech Stack

- Frontend: React + Tailwind CSS + ethers.js (Vite)
- Backend: Node.js + Express
- Database: MongoDB
- Auth: JWT

## Setup

### Prerequisites

- Node.js
- MongoDB (local or Atlas)
- Docker (optional for MongoDB)
- MetaMask or Web3 wallet (with Base network support)

### Backend

1. cd backend
2. npm install
3. Create .env file with:
   ```
   MONGODB_URI=mongodb://localhost:27017/dropverse
   JWT_SECRET=your_secret
   PORT=5000
   ```
4. npm run dev

### Frontend

1. cd frontend
2. npm install
3. npm run dev

### MongoDB

If using Docker:
```
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

## Usage

- Register/Login
- Connect your Web3 wallet via the navbar
- View tasks and submit proofs
- Request withdrawals to your connected wallet
- Admin can approve submissions
- Admin manages everything

## Web3 Features

- **Wallet Connection**: Connect MetaMask or other Web3 wallets
- **Network Support**: Base Mainnet integration with automatic network switching
- **Wallet Balance**: View your ETH balance in the dashboard
- **Secure Withdrawals**: Withdrawals use your connected wallet address
- **Network Detection**: Shows current network with Base network recommendations

## X (Twitter) Tasks

The platform includes various X (Twitter) related tasks that users can complete for rewards:

- **Follow Tasks**: Follow official accounts like @DropVerse, @Coinbase, @base
- **Like Tasks**: Like announcement tweets and promotional content
- **Retweet Tasks**: Retweet promotional tweets and ecosystem updates
- **Post Tasks**: Create original tweets mentioning the platform or ecosystem

All tasks require admin approval for reward distribution.

## Deployment

- Frontend: Build with `npm run build` and deploy to Vercel/Netlify
- Backend: Deploy to Heroku/Render with MongoDB Atlas