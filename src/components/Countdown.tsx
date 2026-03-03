import { useState, useEffect } from "react";

interface CountdownProps {
    targetDate: string;
    name: string;
    onComplete: () => void;
}

interface TimeLeft {
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
}

function getTimeLeft(target: Date): TimeLeft | null {
    const now = new Date().getTime();
    const diff = target.getTime() - now;

    if (diff <= 0) return null;

    return {
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((diff % (1000 * 60)) / 1000),
    };
}

// Starry background
function Stars() {
    const stars = Array.from({ length: 50 }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: Math.random() * 3 + 1,
        delay: Math.random() * 5,
        duration: Math.random() * 3 + 2,
    }));

    return (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {stars.map((star) => (
                <div
                    key={star.id}
                    className="absolute rounded-full bg-pink-300 animate-twinkle"
                    style={{
                        left: `${star.x}%`,
                        top: `${star.y}%`,
                        width: `${star.size}px`,
                        height: `${star.size}px`,
                        animationDelay: `${star.delay}s`,
                        animationDuration: `${star.duration}s`,
                    }}
                />
            ))}
        </div>
    );
}

function TimeUnit({ value, label }: { value: number; label: string }) {
    return (
        <div className="flex flex-col items-center">
            <div className="relative">
                <div className="bg-white/60 backdrop-blur-sm rounded-xl sm:rounded-2xl p-3 sm:p-4 md:p-6 min-w-[60px] sm:min-w-[80px] md:min-w-[100px] border border-pink-200 shadow-lg">
                    <span className="text-2xl sm:text-4xl md:text-6xl font-bold bg-gradient-to-b from-birthday-pink to-birthday-purple bg-clip-text text-transparent">
                        {String(value).padStart(2, "0")}
                    </span>
                </div>
            </div>
            <span className="text-xs sm:text-sm text-pink-400 mt-2 uppercase tracking-wider">
                {label}
            </span>
        </div>
    );
}

export default function Countdown({
    targetDate,
    name,
    onComplete,
}: CountdownProps) {
    const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(
        getTimeLeft(new Date(targetDate))
    );
    const [show, setShow] = useState(false);

    useEffect(() => {
        // Entrance animation
        setTimeout(() => setShow(true), 100);

        const target = new Date(targetDate);
        const timer = setInterval(() => {
            const remaining = getTimeLeft(target);
            if (!remaining) {
                clearInterval(timer);
                setTimeLeft(null);
                onComplete();
            } else {
                setTimeLeft(remaining);
            }
        }, 1000);

        // Check immediately
        if (!getTimeLeft(target)) {
            onComplete();
        }

        return () => clearInterval(timer);
    }, [targetDate, onComplete]);

    if (!timeLeft) return null;

    return (
        <div className="fixed inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-pink-100/80 to-pink-200/80 z-50">
            <Stars />

            <div
                className={`relative z-10 flex flex-col items-center gap-4 sm:gap-6 md:gap-8 transition-all duration-1000 px-4 ${show ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
                    }`}
            >
                {/* Title */}
                <div className="text-center mb-2 sm:mb-4">
                    <p className="text-pink-400 text-xs sm:text-sm uppercase tracking-[0.2em] sm:tracking-[0.3em] mb-1 sm:mb-2">
                        menghitung mundur menuju
                    </p>
                    <h1 className="text-xl sm:text-3xl md:text-4xl lg:text-5xl font-bold animate-pulse-glow text-pink-600">
                        Ulang Tahun {name}
                    </h1>
                </div>

                {/* Timer */}
                <div className="flex flex-wrap justify-center gap-2 sm:gap-4 md:gap-6">
                    <TimeUnit value={timeLeft.days} label="Hari" />
                    <div className="flex items-center text-2xl sm:text-4xl md:text-5xl text-pink-300 pt-0 pb-6">
                        :
                    </div>
                    <TimeUnit value={timeLeft.hours} label="Jam" />
                    <div className="flex items-center text-2xl sm:text-4xl md:text-5xl text-pink-300 pt-0 pb-6">
                        :
                    </div>
                    <TimeUnit value={timeLeft.minutes} label="Menit" />
                    <div className="flex items-center text-2xl sm:text-4xl md:text-5xl text-pink-300 pt-0 pb-6">
                        :
                    </div>
                    <TimeUnit value={timeLeft.seconds} label="Detik" />
                </div>

                {/* Decorative element */}
                <div className="mt-4 sm:mt-6 text-pink-300 text-2xl sm:text-3xl md:text-4xl">✨ 🎂 ✨</div>
            </div>
        </div>
    );
}
