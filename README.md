# Memories

A place to share photos of where you've been and the stories behind them, built
with the MERN stack.

![Photos of places hanging from a line](./thumbnail.webp)

**Live site:** https://memories-wheat.vercel.app

## Features

- Memories with a photo, story, place, date and tags, which can be edited and
  deleted by their author
- Search, popular tags, and sorting by newest or most liked
- Likes and comments
- Accounts with an email and password, or with Google
- A page for each person's memories, and one for the memories you like
- Photos are made smaller before they are uploaded, and hidden details such as
  their location are left out
- Light and dark mode, on desktop and mobile

## Built with

- **Client:** React 19, Vite, React Router, TanStack Query
- **Server:** Node.js, Express 5, MongoDB with Mongoose, JSON Web Tokens, bcrypt,
  Google Identity Services

## Run it locally

You need Node.js 26 and a MongoDB database. The server also runs on Node.js 22
or newer.

Start the server:

```sh
cd server
npm install
cp .env.example .env   # then set CONNECTION_URL and SECRET_KEY
npm run dev
```

Start the client in a second terminal:

```sh
cd client
npm install
cp .env.example .env.local
npm run dev
```

The client opens at http://localhost:3000. On a Mac, AirPlay may already use
port 5000. In that case set another `PORT` in `server/.env`, and the same port in
`VITE_API_URL` in `client/.env.local`.

Run the server's tests with `npm test` in `server`.

## Google sign-in

The Google button is hidden until you set it up:

1. In the [Google Cloud Console](https://console.cloud.google.com/apis/credentials),
   create an OAuth client ID of the type "Web application".
2. Under "Authorized JavaScript origins", add the address of the client, such as
   `http://localhost:3000` and `http://localhost`, and the live address.
3. Put the client ID in `GOOGLE_CLIENT_ID` for the server and in
   `VITE_GOOGLE_CLIENT_ID` for the client. The ID is public. The client secret
   isn't needed.

The server checks each Google login against Google's keys. If the email already
has an account with a password, that password is asked for once to connect them.

## Start again with sample data

`npm run reset` in `server` deletes every account and memory in the database in `CONNECTION_URL`, then adds four sample members and 12 memories from `server/data/sample.js`. Their pictures are in `server/data/photos` and were drawn for this project. It only shows what it would delete unless you run `npm run reset -- --yes`.

The sample members get random passwords that are never shown, so nobody can log in as them.

## Author

[Mukesh Sharma](https://mukesh-sharma.vercel.app/)
