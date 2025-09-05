import { useCallback, useEffect, useState } from "react";
import { useSocket } from "../providers/Socket";
import { useNavigate } from "react-router-dom";

export const Home = () => {
    const { socket } = useSocket();
    const [email, setEmail] = useState("");
    const [roomId, setRoomId] = useState("");
    const navigate = useNavigate();

    const handleRoomJoined = useCallback(({ roomId }) => {
        navigate(`/room/${roomId}`);
    }, [navigate]);

    useEffect(() => {
        socket.on('joined-room', handleRoomJoined);
        return () => {
            socket.off('joined-room', handleRoomJoined);
        }
    }, [socket, navigate, handleRoomJoined]);

    const handleRoomJoin = () => socket.emit('join-room', { emailId: email, roomId });

    return <div className='homepage-container'>
        <div className="input-container">
            <input type="text" value={email} onChange={e => setEmail(e.target.value)} placeholder="Enter your email here" />
            <input type="text" value={roomId} onChange={e => setRoomId(e.target.value)} placeholder="Enter room code here" />
            <button onClick={handleRoomJoin}>Enter Room</button>
        </div>
    </div>;
}