# SolTip - Seamless Tipping on Solana

A decentralized tipping system that makes sending SOL as easy as sending a message. Built as my Q3 Builders Cohort capstone project.

## What is SolTip?

I wanted to solve a simple problem: why should tipping content creators require some crypto knowledge? With SolTip, you just need a username like "@alice" to send tips instantly.

The system runs entirely on Solana's (devnet lol) blockchain with three interconnected programs that handle everything from user registration, to tipping, to analytics.

## How it works

1. **Register a username** - Claim your unique identifier pseudo
2. **Initialize your tip jar** - Set up your account to receive tips  
3. **Send tips easily** - Just username + amount + optional message
4. **Withdraw anytime** - Your tips, that you can withdraw easily

## Technical Architecture

The project consists of three Solana programs:

- **Tipping Program** - Core functionality for sending/receiving tips
- **Analytics Program** - Tracks usage stats and volumes
- **Username Registry** - Maps usernames to wallet addresses

All programs use PDAs (Program Derived Addresses) for deterministic account generation and are deployed on devnet.

## Running the Tests

I've written tests that currently pass 12/12 on devnet, 4 for each solana program. To run them :

-Make sure you're on devnet

solana config set --url devnet

Run all tests

anchor test --provider.cluster devnet --skip-deploy


The tests cover:
- Username registration and validation
- Tip account initialization
- Sending tips with various amounts
- Withdrawal functionality
- Error handling for edge cases

## Current Status

Core programs deployed to devnet  
All tests passing  
Frontend in development (Next.js)  
Mobile wallet integration paused, maybe too ambitious.

## Frontend Preview

Working on a React/Next.js interface with AI help:
- Clean design
- Wallet adapter integration
- Real-time transaction tracking
- Username search functionality

## Known Issues & Future Work

- Need to implement account closing methods for easier testing !!!
- Considering integration with Para Wallet for better mobile UX
- Want to add notification system for received tips
