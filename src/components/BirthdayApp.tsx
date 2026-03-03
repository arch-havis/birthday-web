import { useState, useCallback, useMemo, useEffect } from "react";
import Countdown from "./Countdown";
import Celebration from "./Celebration";
import Cake from "./Cake";
import PhotoAlbum from "./PhotoAlbum";
import FinalMessage from "./FinalMessage";
import AudioPlayer from "./AudioPlayer";
import PhotoBackdrop from "./PhotoBackdrop";
import { shuffleArray } from "../lib/photos";

type Phase =
    | "countdown"
    | "tap-to-start"
    | "celebration"
    | "cake"
    | "photos"
    | "final";

interface BirthdayAppProps {
    name: string;
    date: string;
    age: string;
    photos: string[];
    giftTitle: string;
    giftText: string;
    giftSubtitle: string;
}

export default function BirthdayApp({
    name,
    date,
    age,
    photos: rawPhotos,
    giftTitle,
    giftText,
    giftSubtitle,
}: BirthdayAppProps) {
    // Check if birthday is already past
    const birthdayPassed = useMemo(
        () => new Date(date).getTime() <= Date.now(),
        [date]
    );

    const [phase, setPhase] = useState<Phase>(
        birthdayPassed ? "tap-to-start" : "countdown"
    );
    const [flameOut, setFlameOut] = useState(false);
    const [tapCount, setTapCount] = useState(0);
    const [showInstruction, setShowInstruction] = useState(false);
    const [audioPlaying, setAudioPlaying] = useState(false);

    // Shuffle photos once on mount
    const photos = useMemo(() => shuffleArray(rawPhotos), [rawPhotos]);

    // Phase transitions
    const handleCountdownComplete = useCallback(() => {
        setPhase("tap-to-start");
    }, []);

    const handleTapToStart = useCallback(() => {
        setPhase("celebration");
        setAudioPlaying(true);
    }, []);

    const handleCelebrationComplete = useCallback(() => {
        setPhase("cake");
    }, []);

    const handleFlameOut = useCallback(() => {
        setFlameOut(true);
        setTimeout(() => {
            setShowInstruction(true);
        }, 800);
    }, []);

    const handleCakeTap = useCallback(() => {
        setTapCount((prev) => {
            const next = prev + 1;
            if (next >= 3) {
                setTimeout(() => {
                    if (photos.length > 0) {
                        setPhase("photos");
                    } else {
                        setPhase("final");
                    }
                }, 500);
            }
            return next;
        });
    }, [photos.length]);

    const handleAllPhotosShown = useCallback(() => {
        setPhase("final");
    }, []);

    // Debug: log phase
    useEffect(() => {
        console.log(`[BirthdayApp] Phase: ${phase}`);
    }, [phase]);

    return (
        <div className="relative min-h-screen bg-gradient-to-b from-pink-50 to-pink-100">
            {/* Blurred photo backdrop — only when photos exist */}
            {photos.length > 0 && <PhotoBackdrop photos={photos} />}

            {/* Audio player — always mounted when playing */}
            <AudioPlayer playing={audioPlaying} />

            {/* Phase 1: Countdown */}
            {phase === "countdown" && (
                <Countdown
                    targetDate={date}
                    name={name}
                    onComplete={handleCountdownComplete}
                />
            )}

            {/* Tap to start overlay */}
            {phase === "tap-to-start" && (
                <div
                    className="fixed inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-pink-100/80 to-pink-200/80 z-50 cursor-pointer px-4"
                    onClick={handleTapToStart}
                >
                    <div className="text-center animate-fade-in-up">
                        <div className="text-4xl sm:text-5xl md:text-6xl mb-4 sm:mb-6">🎉</div>
                        <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-pink-600 mb-3 sm:mb-4">
                            Ini Hari Ulang Tahun {name}!
                        </h2>
                        <button className="px-6 sm:px-8 py-3 sm:py-4 bg-gradient-to-r from-birthday-pink to-pink-500 rounded-full text-white text-base sm:text-lg font-semibold hover:scale-105 transition-transform animate-pulse shadow-lg">
                            Ketuk untuk merayakan 🎂
                        </button>
                        <p className="text-pink-400 text-xs sm:text-sm mt-3 sm:mt-4">
                            🔊 Nyalakan suara untuk pengalaman terbaik
                        </p>
                    </div>
                </div>
            )}

            {/* Phase 2: Celebration */}
            {phase === "celebration" && (
                <Celebration
                    name={name}
                    onComplete={handleCelebrationComplete}
                />
            )}

            {/* Phase 3: Cake & Candle */}
            {phase === "cake" && (
                <Cake
                    onFlameOut={handleFlameOut}
                    onCakeTap={handleCakeTap}
                    flameOut={flameOut}
                    tapCount={tapCount}
                    showInstruction={showInstruction}
                />
            )}

            {/* Phase 4: Photo Album */}
            {phase === "photos" && (
                <PhotoAlbum
                    photos={photos}
                    onAllPhotosShown={handleAllPhotosShown}
                />
            )}

            {/* Phase 5: Final Message */}
            {phase === "final" && (
                <FinalMessage
                    name={name}
                    age={age}
                    giftTitle={giftTitle}
                    giftText={giftText}
                    giftSubtitle={giftSubtitle}
                />
            )}
        </div>
    );
}
