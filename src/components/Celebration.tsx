import { useEffect, useState, useMemo } from "react";
import { useConfetti } from "../hooks/useConfetti";

interface CelebrationProps {
    name: string;
    onComplete: () => void;
}

// Balloon colors
const BALLOON_COLORS = [
    "#ff6b9d",
    "#c44dff",
    "#ffd700",
    "#ff4500",
    "#00bfff",
    "#ff69b4",
    "#7b68ee",
    "#ffa500",
];

interface Balloon {
    id: number;
    color: string;
    x: number;
    delay: number;
    size: number;
    duration: number;
}

function BalloonSVG({ color, size }: { color: string; size: number }) {
    return (
        <svg
            width={size}
            height={size * 1.4}
            viewBox="0 0 60 84"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            {/* Balloon body */}
            <ellipse cx="30" cy="28" rx="25" ry="28" fill={color} />
            <ellipse
                cx="22"
                cy="18"
                rx="8"
                ry="10"
                fill="white"
                fillOpacity="0.3"
            />
            {/* Knot */}
            <polygon points="27,56 33,56 30,62" fill={color} />
            {/* String */}
            <path
                d="M30 62 Q28 72 32 84"
                stroke={color}
                strokeWidth="1.5"
                fill="none"
                strokeOpacity="0.6"
            />
        </svg>
    );
}

export default function Celebration({ name, onComplete }: CelebrationProps) {
    const [show, setShow] = useState(false);
    const { fireBurst, fireSides } = useConfetti();

    const balloons = useMemo<Balloon[]>(
        () =>
            Array.from({ length: 12 }, (_, i) => ({
                id: i,
                color: BALLOON_COLORS[i % BALLOON_COLORS.length],
                x: Math.random() * 90 + 5,
                delay: Math.random() * 2,
                size: Math.random() * 15 + 30,
                duration: Math.random() * 3 + 4,
            })),
        []
    );

    useEffect(() => {
        setShow(true);

        // Fire confetti bursts
        fireBurst();
        setTimeout(() => fireSides(), 500);
        setTimeout(() => fireBurst(), 1000);
        setTimeout(() => fireSides(), 1500);

        // Auto-advance to next phase
        const timer = setTimeout(() => {
            onComplete();
        }, 4000);

        return () => clearTimeout(timer);
    }, [fireBurst, fireSides, onComplete]);

    return (
        <div className="fixed inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-pink-100/80 to-pink-200/80 z-50 overflow-hidden">
            {/* Balloons floating up */}
            {balloons.map((balloon) => (
                <div
                    key={balloon.id}
                    className="absolute animate-float-up"
                    style={{
                        left: `${balloon.x}%`,
                        bottom: "-100px",
                        animationDelay: `${balloon.delay}s`,
                        animationDuration: `${balloon.duration}s`,
                    }}
                >
                    <BalloonSVG color={balloon.color} size={balloon.size} />
                </div>
            ))}

            {/* Center text */}
            <div
                className={`relative z-10 text-center transition-all duration-1000 ${show
                    ? "opacity-100 scale-100"
                    : "opacity-0 scale-50"
                    }`}
            >
                <h1 className="text-3xl sm:text-5xl md:text-7xl lg:text-8xl font-bold mb-3 sm:mb-4 animate-pulse-glow">
                    🎉
                </h1>
                <h2 className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-bold bg-gradient-to-r from-birthday-pink via-pink-500 to-birthday-gold bg-clip-text text-transparent px-4">
                    Selamat Ulang Tahun!
                </h2>
                <p className="text-lg sm:text-xl md:text-2xl text-pink-500 mt-3 sm:mt-4">{name}</p>
            </div>
        </div>
    );
}
