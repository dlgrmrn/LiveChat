const express = require('express')
const http = require('http')
const { server } = require('socket.io')
const path = require('path')

const app = express()
const server = http.createServer(app)
const io = new Server(server)

const PORT = process.env.PORT || 3000


const user = {}

app.use(express.static(path.join(__dirname, 'public')));

io.on("connection", (socket) => {
    console.log(" Socket Connected ", socket.id);

    socket.on("user:join", (username) => {
        user[socket.id] = username
        console.log(` ${username} joined the`);

        socket.broadcast.emit("system:message", {
            text: `${username} joined the chat`,
            timestamp: Date.now(),
        })

        io.emit("user:update", Object.values(user))
    })
});

socket.on("chat:message", (msg) => {
    const username = user[socket.id] || "Anonymous"
    console.log(`${username}: ${msg}`);

    io.emit("chat:message", {
        username,
        text: msg,
        timestamp: Date.now(),
        socketId: socket.id,
    })
})

socket.on("chat:typing", (istyping) => {
    const username = user[socket.id] || "Anonymous"
    if (username) {
        socket.broadcast.emit("chat:typing", {
            username,
            istyping,
        })
    }
})

socket.on("disconnect", () => { 
    const username = user[socket.id]
    if (username) {
        delete user[socket.id]
        console.log(`${username} disconnected`);

        io.emit("system.message", {
            text: `${username} left the chat`,
            timestamp: Date.now(),
        });

        io.emit("user:update", Object.values(user));
    }
})

server.listen(PORT, () => {
    console.log(`Server is running on port http://localhost:${PORT}`);
})