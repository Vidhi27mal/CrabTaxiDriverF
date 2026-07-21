// src/socket/socket.js

import { io } from "socket.io-client";

const socket = io("https://simile-suds-large.ngrok-free.dev", {
  transports: ["websocket"],
});

export default socket;