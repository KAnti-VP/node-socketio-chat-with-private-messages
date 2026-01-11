let socket = io();

const loginBtn = document.getElementById("loginBtn");
const loginDiv = document.getElementById("login");
const usernameInput = document.getElementById("username");

const chatContainerDiv = document.getElementById("chatContainer");
const form = document.getElementById("form");
const chat = document.getElementById("chat");
const messageInput = document.getElementById("msginput");
const toUserInput = document.getElementById("toUser");
const logoutBtn = document.getElementById("logoutBtn");

let currentUsername = null;

/* ======================
   LOGIN
====================== */
loginBtn.addEventListener("click", () => {
	const username = usernameInput.value.trim();
	if (!username) return;

	socket.emit("set username", username);
});

/* ======================
   ÜZENET KÜLDÉS
====================== */
form.addEventListener("submit", (e) => {
	e.preventDefault();

	const message = messageInput.value.trim();
	const toUser = toUserInput.value.trim();

	if (!message) return;

	// Privát vagy publikus üzenet
	if (toUser) {
		socket.emit("private message", {
			to: toUser,
			message
		});
	} else {
		socket.emit("chat message", message);
	}

	messageInput.value = "";
});

/* ======================
   LOGOUT
====================== */
logoutBtn.addEventListener("click", () => {
	socket.emit("logout");
	socket.disconnect();

	loginDiv.style.display = "block";
	chatContainerDiv.style.display = "none";
	chat.innerHTML = "";

	socket = io();
	registerSocketEvents();
});

/* ======================
   SOCKET ESEMÉNYEK
====================== */
function registerSocketEvents() {

	socket.on("user set", (username) => {
		currentUsername = username;
		loginDiv.style.display = "none";
		chatContainerDiv.style.display = "block";
	});

	socket.on("user exists", (msg) => {
		alert(msg);
	});

	// Publikus és rendszerüzenetek
	socket.on("chat message", (msg) => {
		addMessage(msg);
	});

	// Privát üzenet fogadása
	socket.on("private message", (msg) => {
		addMessage(`🔒 (private) ${msg.from}: ${msg.message}`);
	});

	// Privát hiba (pl. user nem létezik)
	socket.on("private error", (msg) => {
		addMessage(`⚠️ ${msg}`);
	});
}

/* ======================
   UI HELPER
====================== */
function addMessage(text) {
	const item = document.createElement("li");
	item.textContent = text;
	chat.appendChild(item);
	window.scrollTo(0, document.body.scrollHeight);
}

registerSocketEvents();
