// components/VideoPlayer.jsx
import { useEffect, useRef } from "react";

export const VideoPlayer = ({ stream, muted = false }) => {
    const videoRef = useRef(null);

    useEffect(() => {
        if (videoRef.current && stream) videoRef.current.srcObject = stream;
    }, [stream]);

    return <video
        ref={videoRef}
        autoPlay
        playsInline
        muted={muted}
        style={{
            width: "300px",
            borderRadius: "10px",
            backgroundColor: "black"
        }}
    />;
};

