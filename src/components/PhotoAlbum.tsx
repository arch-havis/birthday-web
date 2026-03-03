import { useState, useEffect, useRef, useCallback } from "react";

interface PhotoAlbumProps {
    photos: string[];
    onAllPhotosShown: () => void;
}

const BATCH_SIZE = 6;

export default function PhotoAlbum({
    photos,
    onAllPhotosShown,
}: PhotoAlbumProps) {
    const [show, setShow] = useState(false);
    const [visibleCount, setVisibleCount] = useState(BATCH_SIZE);
    const [loadedPhotos, setLoadedPhotos] = useState<Set<number>>(new Set());
    const sentinelRef = useRef<HTMLDivElement>(null);
    const allShownTriggered = useRef(false);

    useEffect(() => {
        setTimeout(() => setShow(true), 100);
    }, []);

    // Intersection observer for infinite scroll
    useEffect(() => {
        const sentinel = sentinelRef.current;
        if (!sentinel) return;

        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0].isIntersecting && visibleCount < photos.length) {
                    setVisibleCount((prev) => Math.min(prev + BATCH_SIZE, photos.length));
                }
            },
            { threshold: 0.1 }
        );

        observer.observe(sentinel);
        return () => observer.disconnect();
    }, [visibleCount, photos.length]);

    // Check if all photos are shown
    useEffect(() => {
        if (
            visibleCount >= photos.length &&
            photos.length > 0 &&
            !allShownTriggered.current
        ) {
            allShownTriggered.current = true;
            // Wait a bit after last batch loads
            setTimeout(() => {
                onAllPhotosShown();
            }, 1500);
        }
    }, [visibleCount, photos.length, onAllPhotosShown]);

    const handleImageLoad = useCallback((index: number) => {
        setLoadedPhotos((prev) => new Set(prev).add(index));
    }, []);

    if (photos.length === 0) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <p className="text-pink-400 text-xl">Belum ada foto! 📷</p>
            </div>
        );
    }

    const currentPhotos = photos.slice(0, visibleCount);

    return (
        <div
            className={`min-h-screen px-3 sm:px-4 md:px-6 py-6 sm:py-8 transition-all duration-1000 relative z-10 ${show ? "opacity-100" : "opacity-0"
                }`}
        >
            {/* Header */}
            <div className="text-center mb-8 animate-fade-in-up">
                <h2 className="text-xl sm:text-2xl md:text-3xl font-bold bg-gradient-to-r from-birthday-pink to-pink-500 bg-clip-text text-transparent">
                    ✨ Kenangan ✨
                </h2>
            </div>

            {/* Photo grid */}
            <div className="max-w-5xl mx-auto columns-1 sm:columns-2 md:columns-3 lg:columns-3 gap-3 sm:gap-4 space-y-3 sm:space-y-4">
                {currentPhotos.map((photo, index) => (
                    <div
                        key={photo}
                        className="break-inside-avoid animate-fade-in-up"
                        style={{
                            animationDelay: `${(index % BATCH_SIZE) * 0.1}s`,
                        }}
                    >
                        <div
                            className={`relative overflow-hidden rounded-lg sm:rounded-xl border border-pink-200 bg-white/60 shadow-md transition-all duration-500 ${loadedPhotos.has(index)
                                ? "opacity-100 scale-100"
                                : "opacity-0 scale-95"
                                }`}
                        >
                            <img
                                src={photo}
                                alt={`Kenangan ${index + 1}`}
                                loading="lazy"
                                decoding="async"
                                onLoad={() => handleImageLoad(index)}
                                className="w-full h-auto object-cover hover:scale-105 transition-transform duration-500"
                            />
                            {/* Subtle gradient overlay */}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent pointer-events-none" />
                        </div>
                    </div>
                ))}
            </div>

            {/* Scroll sentinel for loading more */}
            {visibleCount < photos.length && (
                <div ref={sentinelRef} className="flex justify-center py-8">
                    <div className="flex gap-1">
                        <div className="w-2 h-2 bg-birthday-pink rounded-full animate-bounce" />
                        <div
                            className="w-2 h-2 bg-birthday-purple rounded-full animate-bounce"
                            style={{ animationDelay: "0.1s" }}
                        />
                        <div
                            className="w-2 h-2 bg-birthday-gold rounded-full animate-bounce"
                            style={{ animationDelay: "0.2s" }}
                        />
                    </div>
                </div>
            )}

            {/* Spacer when all loaded */}
            {visibleCount >= photos.length && <div className="h-20" />}
        </div>
    );
}
