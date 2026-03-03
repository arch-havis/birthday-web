import { useState, useEffect, useCallback, useRef } from "react";
import { useShake } from "../hooks/useShake";

interface CakeProps {
    onFlameOut: () => void;
    onCakeTap: () => void;
    flameOut: boolean;
    tapCount: number;
    showInstruction: boolean;
}

function Flame({ active }: { active: boolean }) {
    const [extinguishing, setExtinguishing] = useState(false);
    const [showSmoke, setShowSmoke] = useState(false);

    useEffect(() => {
        if (!active) {
            setExtinguishing(true);
            setTimeout(() => setShowSmoke(true), 200);
        }
    }, [active]);

    return (
        <div className="relative flex flex-col items-center">
            {/* Smoke wisps */}
            {showSmoke && (
                <>
                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-white/40 animate-smoke" />
                    <div
                        className="absolute -top-6 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-white/30 animate-smoke"
                        style={{ animationDelay: "0.2s" }}
                    />
                    <div
                        className="absolute -top-10 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-white/20 animate-smoke"
                        style={{ animationDelay: "0.4s" }}
                    />
                </>
            )}

            {/* Flame */}
            {active && !extinguishing && (
                <div className="relative animate-flicker cursor-pointer">
                    {/* Outer glow */}
                    <div className="absolute -inset-4 rounded-full animate-flame-glow" />
                    {/* Main flame */}
                    <div
                        className="w-4 h-8 rounded-full relative"
                        style={{
                            background:
                                "radial-gradient(ellipse at bottom, #ffd700 0%, #ff8c00 40%, #ff4500 70%, transparent 100%)",
                        }}
                    />
                    {/* Inner flame */}
                    <div
                        className="absolute bottom-0 left-1/2 -translate-x-1/2 w-2 h-5 rounded-full"
                        style={{
                            background:
                                "radial-gradient(ellipse at bottom, #fff5cc 0%, #ffd700 60%, transparent 100%)",
                        }}
                    />
                </div>
            )}

            {/* Extinguishing flame (shrinking) */}
            {extinguishing && active && (
                <div className="transition-all duration-500 opacity-0 scale-0">
                    <div
                        className="w-4 h-8 rounded-full"
                        style={{
                            background:
                                "radial-gradient(ellipse at bottom, #ffd700 0%, #ff8c00 40%, #ff4500 70%, transparent 100%)",
                        }}
                    />
                </div>
            )}
        </div>
    );
}

function CakeSVG({
    onClick,
    showCursor,
}: {
    onClick: () => void;
    showCursor: boolean;
}) {
    return (
        <div
            onClick={onClick}
            className={`relative ${showCursor ? "cursor-pointer active:scale-95 transition-transform" : ""}`}
        >
            {/* Cake layers */}
            <svg
                width="200"
                height="160"
                viewBox="0 0 200 160"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="drop-shadow-2xl w-[160px] h-[128px] sm:w-[200px] sm:h-[160px] md:w-[260px] md:h-[208px]"
            >
                {/* Bottom layer */}
                <rect x="20" y="100" width="160" height="50" rx="8" fill="#e8739e" />
                <rect
                    x="20"
                    y="100"
                    width="160"
                    height="15"
                    rx="8"
                    fill="#f092b6"
                />
                {/* Frosting drips */}
                <circle cx="40" cy="100" r="6" fill="#f8c8dc" />
                <circle cx="65" cy="100" r="8" fill="#f8c8dc" />
                <circle cx="95" cy="100" r="5" fill="#f8c8dc" />
                <circle cx="120" cy="100" r="7" fill="#f8c8dc" />
                <circle cx="150" cy="100" r="6" fill="#f8c8dc" />
                <circle cx="170" cy="100" r="5" fill="#f8c8dc" />

                {/* Top layer */}
                <rect x="40" y="60" width="120" height="45" rx="8" fill="#c44dff" />
                <rect x="40" y="60" width="120" height="12" rx="8" fill="#d580ff" />
                {/* Frosting drips */}
                <circle cx="55" cy="60" r="5" fill="#e8b3ff" />
                <circle cx="80" cy="60" r="7" fill="#e8b3ff" />
                <circle cx="110" cy="60" r="4" fill="#e8b3ff" />
                <circle cx="135" cy="60" r="6" fill="#e8b3ff" />
                <circle cx="155" cy="60" r="5" fill="#e8b3ff" />

                {/* Decorative dots */}
                <circle cx="50" cy="125" r="3" fill="#ffd700" />
                <circle cx="75" cy="125" r="3" fill="#ffd700" />
                <circle cx="100" cy="125" r="3" fill="#ffd700" />
                <circle cx="125" cy="125" r="3" fill="#ffd700" />
                <circle cx="150" cy="125" r="3" fill="#ffd700" />

                {/* Plate */}
                <ellipse cx="100" cy="152" rx="90" ry="8" fill="#f0e0d0" />

                {/* Candle */}
                <rect x="95" y="30" width="10" height="32" rx="2" fill="#fff5cc" />
                <rect x="96" y="30" width="3" height="32" rx="1" fill="#ffeebb" />
            </svg>
        </div>
    );
}

export default function Cake({
    onFlameOut,
    onCakeTap,
    flameOut,
    tapCount,
    showInstruction,
}: CakeProps) {
    const [show, setShow] = useState(false);
    const [isMobile, setIsMobile] = useState(false);
    const [shakeListening, setShakeListening] = useState(false);
    const [showFallbackHint, setShowFallbackHint] = useState(false);
    const fallbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const handleShake = useCallback(() => {
        if (!flameOut) {
            onFlameOut();
        }
    }, [flameOut, onFlameOut]);

    const { startListening, stopListening } = useShake({
        threshold: 15,
        onShake: handleShake,
    });

    useEffect(() => {
        setShow(true);
        const mobile =
            /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
            "ontouchstart" in window;
        setIsMobile(mobile);
    }, []);

    // Start shake listening on mobile
    useEffect(() => {
        if (isMobile && !flameOut && !shakeListening) {
            startListening().then((success) => {
                setShakeListening(success);
                if (!success) {
                    // If permission denied, show tap fallback immediately
                    setShowFallbackHint(true);
                }
            });
        }
        if (flameOut) {
            stopListening();
        }
    }, [isMobile, flameOut, shakeListening, startListening, stopListening]);

    // Show fallback hint after 5 seconds
    useEffect(() => {
        if (!flameOut && isMobile && !showFallbackHint) {
            fallbackTimerRef.current = setTimeout(() => {
                setShowFallbackHint(true);
            }, 5000);
        }
        return () => {
            if (fallbackTimerRef.current) clearTimeout(fallbackTimerRef.current);
        };
    }, [flameOut, isMobile, showFallbackHint]);

    const handleFlameClick = () => {
        if (!flameOut) {
            onFlameOut();
        }
    };

    const handleCakeClick = () => {
        if (flameOut) {
            onCakeTap();
        }
    };

    return (
        <div
            className={`fixed inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-pink-100/80 to-pink-200/80 z-50 transition-all duration-1000 ${show ? "opacity-100" : "opacity-0"
                }`}
        >
            {/* Cake container */}
            <div className="relative animate-bounce-in">
                {/* Flame positioned above candle */}
                <div
                    className="absolute left-1/2 -translate-x-1/2 top-0 z-10"
                    onClick={handleFlameClick}
                    style={{ cursor: !flameOut ? "pointer" : "default" }}
                >
                    <Flame active={!flameOut} />
                </div>

                {/* Cake */}
                <div className="mt-6">
                    <CakeSVG onClick={handleCakeClick} showCursor={flameOut} />
                </div>
            </div>

            {/* Instruction text */}
            <div className="mt-6 sm:mt-8 text-center px-4">
                {!flameOut && (
                    <div className="animate-fade-in-up">
                        {isMobile ? (
                            <div className="flex flex-col items-center gap-2">
                                <p className="text-base sm:text-lg text-pink-600">
                                    📱 Goyangkan HP kamu untuk meniup lilinnya!
                                </p>
                                {showFallbackHint && (
                                    <p className="text-sm text-pink-400 animate-fade-in-up">
                                        atau ketuk apinya 👆
                                    </p>
                                )}
                                {!showFallbackHint && (
                                    <div className="text-3xl animate-shake-hint mt-2">📱</div>
                                )}
                            </div>
                        ) : (
                            <p className="text-base sm:text-lg text-pink-600">
                                👆 Klik apinya untuk meniup lilin!
                            </p>
                        )}
                    </div>
                )}

                {showInstruction && (
                    <div className="animate-fade-in-up">
                        <p className="text-base sm:text-xl text-pink-600 mb-2">
                            Ketuk kue 3 kali untuk buka album kenangan 📸
                        </p>
                        <div className="flex gap-2 justify-center mt-3">
                            {[1, 2, 3].map((i) => (
                                <div
                                    key={i}
                                    className={`w-3 h-3 rounded-full transition-all duration-300 ${tapCount >= i
                                        ? "bg-birthday-pink scale-125"
                                        : "bg-pink-200"
                                        }`}
                                />
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
