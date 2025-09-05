/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useSocket } from "./Socket";


const PeerContext = createContext(null);

export const usePeer = () => useContext(PeerContext);

export const PeerProvider = ({ children }) => {
    const [remoteStream, setRemoteStream] = useState(null);
    const [remoteEmailId, setRemoteEmailId] = useState(null);
    const { socket } = useSocket();

    const peer = useMemo(() => new RTCPeerConnection({
        iceServers: [
            {
                urls: [
                    'stun:stun.l.google.com:19302',
                    'stun:global.stun.twilio.com:3478'
                ]
            }
        ]
    }), []);

    // ICE candidate handling
    useEffect(() => {
        if (!socket) return;

        // Send ICE candidates to remote peer
        peer.onicecandidate = (event) => {
            if (event.candidate && remoteEmailId) {
                socket.emit('ice-candidate', {
                    to: remoteEmailId,
                    candidate: event.candidate
                });
            }
        };

        // Receive ICE candidates from remote peer
        socket.on('ice-candidate', ({ candidate }) => {
            if (candidate) {
                peer.addIceCandidate(new RTCIceCandidate(candidate));
            }
        });

        return () => {
            socket.off('ice-candidate');
        };
    }, [peer, socket, remoteEmailId]);

    const createOffer = async () => {
        const offer = await peer.createOffer();
        await peer.setLocalDescription(offer);
        return offer;
    }

    const setRemoteAns = async (ans) => await peer.setRemoteDescription(ans);

    const createAnswer = async (offer) => {
        await peer.setRemoteDescription(offer);
        const answer = await peer.createAnswer();
        await peer.setLocalDescription(answer);
        return answer;
    }

    const sendStream = async (stream) => {
        // Prevent duplicate tracks
        const senders = peer.getSenders();
        const tracks = stream.getTracks();
        for (const track of tracks) {
            const alreadyAdded = senders.find(sender => sender.track && sender.track.kind === track.kind);
            if (!alreadyAdded) peer.addTrack(track, stream);
        }
    }

    const handleTrackEvent = useCallback((ev) => {
        const streams = ev.streams;
        setRemoteStream(streams[0]);
    }, []);

    useEffect(() => {
        peer.addEventListener('track', handleTrackEvent);
        return () => {
            peer.removeEventListener('track', handleTrackEvent);
        }
    }, [peer, handleTrackEvent]);

    return <PeerContext.Provider value={ {
        peer,
        createOffer,
        setRemoteAns,
        createAnswer,
        sendStream,
        remoteStream,
        setRemoteEmailId
    }}>{children}</PeerContext.Provider>
}