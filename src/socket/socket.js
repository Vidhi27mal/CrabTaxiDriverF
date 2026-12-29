import { io } from "socket.io-client";

const socket = io("https://camcabs-backend-3.onrender.com", {
  transports: ["websocket"],
  autoConnect: true,
});

export default socket;