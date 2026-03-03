import { useEffect, useRef, useCallback } from "react";

interface UseShakeOptions {
    threshold?: number;
    onShake: () => void;
}

export function useShake({ threshold = 15, onShake }: UseShakeOptions) {
    const lastShakeTime = useRef(0);
    const enabled = useRef(true);

    const handleMotion = useCallback(
        (event: DeviceMotionEvent) => {
            if (!enabled.current) return;

            const acc = event.accelerationIncludingGravity;
            if (!acc || acc.x === null || acc.y === null || acc.z === null) return;

            const magnitude = Math.sqrt(
                acc.x * acc.x + acc.y * acc.y + acc.z * acc.z
            );

            const now = Date.now();
            // threshold check + 1 second debounce
            if (magnitude > threshold && now - lastShakeTime.current > 1000) {
                lastShakeTime.current = now;
                onShake();
            }
        },
        [threshold, onShake]
    );

    const requestPermission = useCallback(async () => {
        // iOS 13+ requires permission request on user gesture
        if (
            typeof DeviceMotionEvent !== "undefined" &&
            "requestPermission" in DeviceMotionEvent &&
            typeof (DeviceMotionEvent as any).requestPermission === "function"
        ) {
            try {
                const permission = await (DeviceMotionEvent as any).requestPermission();
                return permission === "granted";
            } catch {
                return false;
            }
        }
        // Android and other browsers don't need permission
        return true;
    }, []);

    const startListening = useCallback(async () => {
        const granted = await requestPermission();
        if (granted) {
            window.addEventListener("devicemotion", handleMotion);
            return true;
        }
        return false;
    }, [requestPermission, handleMotion]);

    const stopListening = useCallback(() => {
        enabled.current = false;
        window.removeEventListener("devicemotion", handleMotion);
    }, [handleMotion]);

    useEffect(() => {
        return () => {
            window.removeEventListener("devicemotion", handleMotion);
        };
    }, [handleMotion]);

    return { startListening, stopListening, requestPermission };
}
