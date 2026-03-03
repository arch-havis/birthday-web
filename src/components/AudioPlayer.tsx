import { useRef, useState, useCallback, useEffect } from "react";
import { Volume2, VolumeX } from "lucide-react";

interface AudioPlayerProps {
    playing: boolean;
}

export default function AudioPlayer({ playing }: AudioPlayerProps) {
    const audioRef = useRef<HTMLAudioElement>(null);
    const [muted, setMuted] = useState(false);
    const [hasInteracted, setHasInteracted] = useState(false);

    const play = useCallback(async () => {
        if (audioRef.current) {
            try {
                audioRef.current.loop = true;
                audioRef.current.volume = 0.5;
                await audioRef.current.play();
                setHasInteracted(true);
            } catch {
                // Autoplay blocked — will try on next user interaction
                console.warn("Audio autoplay blocked");
            }
        }
    }, []);

    useEffect(() => {
        if (playing && !hasInteracted) {
            play();
        }
        if (!playing && audioRef.current) {
            audioRef.current.pause();
        }
    }, [playing, hasInteracted, play]);

    // Also try to play on any user interaction if blocked initially
    useEffect(() => {
        if (!playing) return;

        const handleInteraction = () => {
            if (!hasInteracted) {
                play();
            }
        };

        document.addEventListener("click", handleInteraction, { once: true });
        document.addEventListener("touchstart", handleInteraction, { once: true });

        return () => {
            document.removeEventListener("click", handleInteraction);
            document.removeEventListener("touchstart", handleInteraction);
        };
    }, [playing, hasInteracted, play]);

    const toggleMute = useCallback(() => {
        if (audioRef.current) {
            audioRef.current.muted = !muted;
            setMuted(!muted);
        }
    }, [muted]);

    if (!playing) return null;

    return (
        <>
            <audio ref={audioRef} src="/audio/birthday-song.mp3" preload="auto" />
            <button
                onClick={toggleMute}
                className="fixed bottom-3 right-3 sm:bottom-4 sm:right-4 z-[100] p-2.5 sm:p-3 rounded-full bg-white/70 backdrop-blur-sm border border-pink-200 text-pink-500 hover:bg-pink-100 transition-all duration-300 shadow-md"
                aria-label={muted ? "Unmute" : "Mute"}
            >
                {muted ? <VolumeX size={20} /> : <Volume2 size={20} />}
            </button>
        </>
    );
}
