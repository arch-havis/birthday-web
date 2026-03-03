import { useState, useCallback, useEffect, useRef } from "react";
import { useShake } from "../hooks/useShake";
import { useConfetti } from "../hooks/useConfetti";

interface GiftBoxProps {
    giftTitle: string;
    giftText: string;
    giftSubtitle: string;
}

export default function GiftBox({ giftTitle, giftText, giftSubtitle }: GiftBoxProps) {
    const [opened, setOpened] = useState(false);
    const [showVoucher, setShowVoucher] = useState(false);
    const [shakeCount, setShakeCount] = useState(0);
    const [isMobile, setIsMobile] = useState(false);
    const [shakeListening, setShakeListening] = useState(false);
    const boxRef = useRef<HTMLDivElement>(null);
    const { fireBurst } = useConfetti();

    // Detect mobile
    useEffect(() => {
        const mobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
        setIsMobile(mobile);
    }, []);

    const openGift = useCallback(() => {
        if (opened) return;
        setOpened(true);
        fireBurst();
        setTimeout(() => fireBurst(), 300);
        setTimeout(() => setShowVoucher(true), 800);
    }, [opened, fireBurst]);

    const handleShake = useCallback(() => {
        if (opened) return;
        setShakeCount((prev) => {
            const next = prev + 1;
            // Add extra wobble on each shake
            if (boxRef.current) {
                boxRef.current.classList.remove("animate-gift-wobble-strong");
                void boxRef.current.offsetWidth; // force reflow
                boxRef.current.classList.add("animate-gift-wobble-strong");
            }
            if (next >= 3) {
                setTimeout(() => openGift(), 400);
            }
            return next;
        });
    }, [opened, openGift]);

    const { startListening } = useShake({
        threshold: 20,
        onShake: handleShake,
    });

    // Start listening to shake on mount for mobile
    useEffect(() => {
        if (isMobile && !shakeListening && !opened) {
            startListening().then((ok) => {
                if (ok) setShakeListening(true);
            });
        }
    }, [isMobile, shakeListening, opened, startListening]);

    // Desktop: click to open
    const handleClick = useCallback(() => {
        if (!isMobile) {
            openGift();
        } else if (!shakeListening) {
            // If shake permission was denied, allow tap as fallback
            startListening().then((ok) => {
                if (ok) {
                    setShakeListening(true);
                } else {
                    openGift();
                }
            });
        }
    }, [isMobile, shakeListening, openGift, startListening]);

    return (
        <div className="flex flex-col items-center gap-4 sm:gap-6 mt-8 sm:mt-10 w-full px-4">
            {!opened ? (
                <>
                    {/* Gift box */}
                    <div
                        ref={boxRef}
                        onClick={handleClick}
                        className="relative cursor-pointer animate-gift-wobble select-none"
                    >
                        {/* Sparkles around the box */}
                        <div className="absolute -inset-4 sm:-inset-6">
                            {[...Array(6)].map((_, i) => (
                                <span
                                    key={i}
                                    className="absolute text-lg sm:text-xl animate-twinkle"
                                    style={{
                                        left: `${15 + Math.random() * 70}%`,
                                        top: `${10 + Math.random() * 80}%`,
                                        animationDelay: `${i * 0.4}s`,
                                    }}
                                >
                                    ✨
                                </span>
                            ))}
                        </div>

                        {/* Box SVG */}
                        <svg
                            viewBox="0 0 200 200"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                            className="w-36 h-36 sm:w-48 sm:h-48 md:w-56 md:h-56 drop-shadow-2xl"
                        >
                            {/* Box body */}
                            <rect x="20" y="80" width="160" height="100" rx="8" fill="#dc2626" />
                            <rect x="20" y="80" width="160" height="100" rx="8" fill="url(#boxGradient)" />

                            {/* Box lid */}
                            <rect x="10" y="55" width="180" height="35" rx="8" fill="#ef4444" />
                            <rect x="10" y="55" width="180" height="35" rx="8" fill="url(#lidGradient)" />

                            {/* Vertical ribbon */}
                            <rect x="85" y="55" width="30" height="125" fill="#fbbf24" />
                            <rect x="85" y="55" width="30" height="125" fill="url(#ribbonGradient)" opacity="0.9" />

                            {/* Horizontal ribbon */}
                            <rect x="10" y="60" width="180" height="25" fill="#fbbf24" />
                            <rect x="10" y="60" width="180" height="25" fill="url(#ribbonGradient)" opacity="0.9" />

                            {/* Bow - left loop */}
                            <ellipse cx="80" cy="45" rx="22" ry="18" fill="#f59e0b" />
                            <ellipse cx="80" cy="45" rx="18" ry="14" fill="#fbbf24" />

                            {/* Bow - right loop */}
                            <ellipse cx="120" cy="45" rx="22" ry="18" fill="#f59e0b" />
                            <ellipse cx="120" cy="45" rx="18" ry="14" fill="#fbbf24" />

                            {/* Bow center */}
                            <circle cx="100" cy="50" r="8" fill="#f59e0b" />
                            <circle cx="100" cy="50" r="6" fill="#fbbf24" />

                            {/* Shading */}
                            <rect x="20" y="80" width="160" height="10" fill="black" fillOpacity="0.1" />

                            {/* Gradients */}
                            <defs>
                                <linearGradient id="boxGradient" x1="20" y1="80" x2="180" y2="180" gradientUnits="userSpaceOnUse">
                                    <stop stopColor="white" stopOpacity="0.15" />
                                    <stop offset="1" stopColor="black" stopOpacity="0.1" />
                                </linearGradient>
                                <linearGradient id="lidGradient" x1="10" y1="55" x2="190" y2="90" gradientUnits="userSpaceOnUse">
                                    <stop stopColor="white" stopOpacity="0.2" />
                                    <stop offset="1" stopColor="black" stopOpacity="0.05" />
                                </linearGradient>
                                <linearGradient id="ribbonGradient" x1="0" y1="0" x2="200" y2="200" gradientUnits="userSpaceOnUse">
                                    <stop stopColor="white" stopOpacity="0.3" />
                                    <stop offset="1" stopColor="black" stopOpacity="0.1" />
                                </linearGradient>
                            </defs>
                        </svg>
                    </div>

                    {/* Shake progress dots */}
                    {isMobile && shakeCount > 0 && shakeCount < 3 && (
                        <div className="flex gap-2 mt-2">
                            {[0, 1, 2].map((i) => (
                                <div
                                    key={i}
                                    className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${i < shakeCount
                                            ? "bg-red-500 scale-125"
                                            : "bg-pink-200"
                                        }`}
                                />
                            ))}
                        </div>
                    )}

                    {/* Instruction */}
                    <p className="text-sm sm:text-base text-pink-500 animate-pulse text-center">
                        {isMobile
                            ? "📱 Goyang HP-mu untuk membuka hadiah!"
                            : "🖱️ Klik kotak hadiah untuk membukanya!"}
                    </p>
                </>
            ) : (
                /* Opened state — voucher */
                <div
                    className={`w-full max-w-sm sm:max-w-md transition-all duration-700 ${showVoucher
                            ? "opacity-100 scale-100 translate-y-0"
                            : "opacity-0 scale-50 translate-y-8"
                        }`}
                >
                    {/* Voucher card */}
                    <div className="relative bg-gradient-to-br from-red-50 via-white to-pink-50 rounded-2xl sm:rounded-3xl border-2 border-dashed border-red-300 p-5 sm:p-8 shadow-2xl overflow-hidden">
                        {/* Decorative corner ribbons */}
                        <div className="absolute top-0 right-0 w-16 h-16 sm:w-20 sm:h-20">
                            <div className="absolute top-0 right-0 w-full h-full bg-gradient-to-bl from-red-500 to-red-400 rounded-bl-3xl opacity-90" />
                            <span className="absolute top-1 right-2 text-white text-lg sm:text-xl">🎁</span>
                        </div>

                        {/* Voucher content */}
                        <div className="text-center space-y-3 sm:space-y-4">
                            <div className="text-3xl sm:text-4xl">🎉</div>
                            <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-red-600">
                                {giftTitle}
                            </h3>
                            <div className="border-t border-b border-red-200 py-3 sm:py-4 my-2">
                                <p className="text-xl sm:text-2xl md:text-3xl font-bold bg-gradient-to-r from-red-500 via-pink-500 to-red-500 bg-clip-text text-transparent leading-snug">
                                    {giftText}
                                </p>
                            </div>
                            <p className="text-sm sm:text-base text-pink-400 italic">
                                {giftSubtitle}
                            </p>
                        </div>

                        {/* Decorative perforations on sides */}
                        <div className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1/2 w-6 h-6 bg-pink-100 rounded-full border border-pink-200" />
                        <div className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 w-6 h-6 bg-pink-100 rounded-full border border-pink-200" />
                    </div>
                </div>
            )}
        </div>
    );
}
