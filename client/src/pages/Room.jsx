import { useCallback, useEffect, useState } from "react";
import { useSocket } from "../providers/Socket";
import { usePeer } from "../providers/Peer";
import { VideoPlayer } from "../components/VideoPlayer";

export const Room = () => {
    const { socket } = useSocket();
    const { createOffer, createAnswer, setRemoteAns, sendStream, remoteStream, setRemoteEmailId } = usePeer();
    const [myStream, setMyStream] = useState(null);
    const [remoteEmail, setRemoteEmail] = useState();
    const [pendingNewUser, setPendingNewUser] = useState(null);
    const [pendingIncomingCall, setPendingIncomingCall] = useState(null);

    const handleNewUserJoined = useCallback(async ({ emailId }) => {
        if (!myStream) {
            setPendingNewUser({ emailId });
            return;
        }
        setRemoteEmail(emailId);
        setRemoteEmailId(emailId);
        await sendStream(myStream);
        const offer = await createOffer();
        socket.emit('call-user', { emailId, offer });
    }, [createOffer, socket, myStream, sendStream, setRemoteEmailId]);

    const handleIncommingCall = useCallback(async ({ from, offer }) => {
        if (!myStream) {
            setPendingIncomingCall({ from, offer });
            return;
        }
        setRemoteEmail(from);
        setRemoteEmailId(from);
        await sendStream(myStream);
        const ans = await createAnswer(offer);
        socket.emit('call-accepted', { emailId: from, ans });
    }, [createAnswer, socket, myStream, sendStream, setRemoteEmailId]);

    const handleCallAccepted = useCallback(async ({ ans }) => {
        console.log('Call got accepted', ans);
        await setRemoteAns(ans);
    }, [setRemoteAns]);

    const getUserMediaStream = useCallback(async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: true });
            setMyStream(stream);
        } catch (error) {
            console.error("Error accessing media devices:", error);
        }
    }, []);

    useEffect(() => {
        getUserMediaStream();
    }, [getUserMediaStream]);

    useEffect(() => {
        socket.on('user-joined', handleNewUserJoined);
        socket.on('incomming-call', handleIncommingCall);
        socket.on('call-accepted', handleCallAccepted);

        return () => {
            socket.off('user-joined', handleNewUserJoined);
            socket.off('incomming-call', handleIncommingCall);
            socket.off('call-accepted', handleCallAccepted);
        };
    }, [socket, handleNewUserJoined, handleIncommingCall, handleCallAccepted]);

    // Process pending events when myStream becomes available
    useEffect(() => {
        if (myStream && pendingNewUser) {
            handleNewUserJoined(pendingNewUser);
            setPendingNewUser(null);
        }
        if (myStream && pendingIncomingCall) {
            handleIncommingCall(pendingIncomingCall);
            setPendingIncomingCall(null);
        }
    }, [myStream, pendingNewUser, pendingIncomingCall, handleNewUserJoined, handleIncommingCall]);

    return (
        <div className="room-page-container">
            <h1>Room Page</h1>
            <h4>You are connected to: {remoteEmail}</h4>
            <div style={{ display: "flex", gap: "20px" }}>
                <div>
                    <h3>My Video</h3>
                    <VideoPlayer stream={myStream} muted={true} />
                </div>
                <div>
                    <h3>Remote Video</h3>
                    <VideoPlayer stream={remoteStream} muted={false} />
                </div>
            </div>
        </div>
    );
};
