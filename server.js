import express from "express";
import http from "http";
import { Server } from "socket.io";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = 3000;

app.use(express.static(path.join(__dirname, "public")));

// username -> socket.id
const users = new Map();

io.on("connection", (socket) => {
	console.log("User connected:", socket.id);

	/* ======================
	   USERNAME
	====================== */
	socket.on("set username", (username) => {

		if (users.has(username)) {
			socket.emit("user exists", "Username already taken!");
			return;
		}

		users.set(username, socket.id);
		socket.username = username;

		socket.emit("user set", username);
		io.emit("chat message", `🟢 ${username} joined the chat`);
	});

	/* ======================
	   PUBLIKUS CHAT
	====================== */
	socket.on("chat message", (msg) => {
		if (!socket.username) return;

		io.emit("chat message", `${socket.username}: ${msg}`);
	});

	/* ======================
	   PRIVÁT ÜZENET
	====================== */
	socket.on("private message", ({ to, message }) => {

		// Ha a címzett nem létezik
		if (!users.has(to)) {
			socket.emit("private error", `User "${to}" not found`);
			return;
		}

		const targetSocketId = users.get(to);

		// Üzenet a címzettnek
		io.to(targetSocketId).emit("private message", {
			from: socket.username,
			message
		});

		// Visszajelzés a küldőnek
		socket.emit(
			"private message",
			{ from: `you → ${to}`, message }
		);
	});

	/* ======================
	   LOGOUT
	====================== */
	socket.on("logout", () => {
		if (socket.username) {
			users.delete(socket.username);
			io.emit("chat message", `🔴 ${socket.username} left the chat`);
		}
	});

	/* ======================
	   DISCONNECT
	====================== */
	socket.on("disconnect", () => {
		if (socket.username && users.has(socket.username)) {
			users.delete(socket.username);
			io.emit("chat message", `🔴 ${socket.username} disconnected`);
		}
	});
});

server.listen(PORT, () => {
	console.log(`Server running on http://localhost:${PORT}`);
});
