import { useCallback, useEffect } from "react";
import { useSocket } from "../providers/Socket"
import { usePeer } from "../providers/Peer";

export const Room = () => {
    const { socket } = useSocket();
    const { createOffer, createAnswer } = usePeer();

    const handleNewUserJoined = useCallback(async ({ emailId }) => {
        console.log('New user Joined room ', emailId);
        const offer = await createOffer();
        socket.emit('call-user', { emailId, offer });
    }, [createOffer, socket]);

    const handleIncommingCall = useCallback(async ({ from, offer }) => {
        console.log('incomming call ', from, offer);
        const ans = await createAnswer(offer);
        socket.emit('call-accepted', { emailId: from, ans });
    }, [createAnswer, socket]);

    const handleCallAccepted = useCallback(() => {

    }, []);

    useEffect(() => {
        socket.on('user-joined', handleNewUserJoined);
        socket.on('incomming-call', handleIncommingCall);
        socket.on('call-accepted', handleCallAccepted);
        return () => {
            socket.off('user-joined', handleNewUserJoined);
            socket.off('incomming-call', handleIncommingCall);
            socket.off('call-accepted', handleCallAccepted);
        }
    }, [socket, handleNewUserJoined, handleIncommingCall, handleCallAccepted]);

    return <div className="room-page-container">
        <h1>Room Page</h1>
    </div>
}