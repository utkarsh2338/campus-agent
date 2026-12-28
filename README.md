# Campus event booking agent

TODO: one or two sentences on what this does.

## How to run it

Needs Node 22.12 or newer, and a MongoDB server (local or Atlas).

Server, in one terminal:

    cd server
    npm install
    cp .env.example .env
    npm run check-db
    npm run dev

Client, in a second terminal:

    cd client
    npm install
    npm run dev

Then open http://localhost:5173.

Tests (these start their own temporary MongoDB):

    cd server
    npm test

TODO: one example event that succeeds, one that fails and releases, and how to resume.

## Main design decisions

TODO

## What I left out

TODO
