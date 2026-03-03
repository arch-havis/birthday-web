import { useEffect, useState } from "react";
import { useConfetti } from "../hooks/useConfetti";
import GiftBox from "./GiftBox";

interface FinalMessageProps {
    name: string;
    age: string;
    giftTitle: string;
    giftText: string;
    giftSubtitle: string;
}

export default function FinalMessage({ name, age, giftTitle, giftText, giftSubtitle }: FinalMessageProps) {
    const [show, setShow] = useState(false);
    const [showAge, setShowAge] = useState(false);
    const { startLoop, stopLoop } = useConfetti();

    useEffect(() => {
        setTimeout(() => setShow(true), 300);
        setTimeout(() => setShowAge(true), 1200);
        startLoop();

        return () => stopLoop();
    }, [startLoop, stopLoop]);

    return (
        <div className="min-h-screen flex flex-col items-center justify-center px-4 sm:px-6 py-10 sm:py-16 relative z-10 bg-gradient-to-b from-pink-100/80 to-pink-200/80">
            {/* Background particles */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                {Array.from({ length: 20 }, (_, i) => (
                    <div
                        key={i}
                        className="absolute w-1 h-1 bg-pink-300 rounded-full animate-twinkle"
                        style={{
                            left: `${Math.random() * 100}%`,
                            top: `${Math.random() * 100}%`,
                            animationDelay: `${Math.random() * 3}s`,
                            animationDuration: `${Math.random() * 2 + 2}s`,
                        }}
                    />
                ))}
            </div>

            <div className="relative z-10 text-center">
                {/* Main message */}
                <div
                    className={`transition-all duration-1000 ${show
                        ? "opacity-100 scale-100"
                        : "opacity-0 scale-50"
                        }`}
                >
                    <div className="text-4xl sm:text-5xl mb-4 sm:mb-6">🎂</div>
                    <h1 className="text-3xl sm:text-5xl md:text-7xl lg:text-8xl font-bold mb-4 sm:mb-6 leading-tight">
                        <span className="bg-gradient-to-r from-birthday-pink via-pink-500 to-birthday-gold bg-clip-text text-transparent animate-pulse-glow inline-block">
                            Selamat Ulang Tahun
                        </span>
                        <br />
                        <span className="bg-gradient-to-r from-birthday-gold via-birthday-pink to-pink-500 bg-clip-text text-transparent">
                            {name}!
                        </span>
                    </h1>
                </div>

                {/* Age */}
                <div
                    className={`transition-all duration-1000 delay-500 ${showAge
                        ? "opacity-100 translate-y-0"
                        : "opacity-0 translate-y-10"
                        }`}
                >
                    <p className="text-xl sm:text-2xl md:text-3xl lg:text-4xl text-pink-500 mb-6 sm:mb-8">
                        Kamu sudah{" "}
                        <span className="font-bold text-birthday-gold">{age}</span> tahun!
                    </p>
                    <div className="text-3xl sm:text-4xl md:text-5xl flex gap-2 sm:gap-3 justify-center flex-wrap">
                        🎈🎉🥳🎊🎈
                    </div>
                </div>

                {/* Hearts floating */}
                <div className="mt-8 sm:mt-12 flex gap-3 sm:gap-4 justify-center text-xl sm:text-2xl opacity-60">
                    {["❤️", "💜", "💛", "💖", "💝"].map((heart, i) => (
                        <span
                            key={i}
                            className="animate-bounce"
                            style={{
                                animationDelay: `${i * 0.2}s`,
                                animationDuration: "1.5s",
                            }}
                        >
                            {heart}
                        </span>
                    ))}
                </div>

                {/* Gift Box */}
                <GiftBox
                    giftTitle={giftTitle}
                    giftText={giftText}
                    giftSubtitle={giftSubtitle}
                />
            </div>
        </div>
    );
}
