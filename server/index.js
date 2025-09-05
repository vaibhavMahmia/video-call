
import express from 'express';
import bodyParser from 'body-parser';
import { Server } from 'socket.io';

const app = express();
app.use(bodyParser.json());

const server = app.listen(8000, () => console.log('HTTP & Socket.IO server running on port: 8000'));
const io = new Server(server, { cors: { origin: "*" } });

const emailToSocketMapping = new Map();
const socketToEmailMapping = new Map();

io.on('connection', (socket) => {

    console.log('new connection: ', socket.id);

    socket.on('join-room', (data) => {
        const { roomId, emailId } = data;
        console.log(`user: ${emailId} joined room: ${roomId}`);
        emailToSocketMapping.set(emailId, socket.id);
        socketToEmailMapping.set(socket.id, emailId);
        socket.join(roomId);
        socket.emit('joined-room', { roomId });
        socket.broadcast.to(roomId).emit('user-joined', { emailId });
    });

    socket.on('call-user', (data) => {
        const { emailId, offer } = data;
        const fromEmail = socketToEmailMapping.get(socket.id);
        const socketId = emailToSocketMapping.get(emailId);
        socket.to(socketId).emit('incomming-call', { from: fromEmail, offer });
    });

    socket.on('call-accepted', (data) => {
        const { emailId, ans } = data;
        const socketId = emailToSocketMapping.get(emailId);
        socket.to(socketId).emit('call-accepted', { ans });
    });

    socket.on('ice-candidate', ({ to, candidate }) => {
        const socketId = emailToSocketMapping.get(to);
        if (socketId) {
            socket.to(socketId).emit('ice-candidate', { candidate });
        }
    });
});