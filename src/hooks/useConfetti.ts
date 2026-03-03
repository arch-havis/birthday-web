import { useCallback, useRef } from "react";
import confetti from "canvas-confetti";

export function useConfetti() {
    const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

    const fireBurst = useCallback(() => {
        confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 },
            colors: ["#ff6b9d", "#c44dff", "#ffd700", "#ff4500", "#00bfff"],
        });
    }, []);

    const fireSides = useCallback(() => {
        // Left side
        confetti({
            particleCount: 50,
            angle: 60,
            spread: 55,
            origin: { x: 0 },
            colors: ["#ff6b9d", "#c44dff", "#ffd700"],
        });
        // Right side
        confetti({
            particleCount: 50,
            angle: 120,
            spread: 55,
            origin: { x: 1 },
            colors: ["#ff6b9d", "#c44dff", "#ffd700"],
        });
    }, []);

    const startLoop = useCallback(() => {
        // Fire immediately
        fireSides();
        // Then loop every 3 seconds
        intervalRef.current = setInterval(() => {
            fireSides();
        }, 3000);
    }, [fireSides]);

    const stopLoop = useCallback(() => {
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
        }
    }, []);

    return { fireBurst, fireSides, startLoop, stopLoop };
}
