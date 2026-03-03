import { useMemo, useState, useEffect } from "react";

interface PhotoBackdropProps {
    photos: string[];
}

const PHOTOS_PER_COLUMN = 8;

export default function PhotoBackdrop({ photos }: PhotoBackdropProps) {
    const [columns, setColumns] = useState(2);

    useEffect(() => {
        const update = () => {
            if (window.innerWidth >= 1024) setColumns(4);
            else if (window.innerWidth >= 768) setColumns(3);
            else setColumns(2);
        };
        update();
        window.addEventListener("resize", update);
        return () => window.removeEventListener("resize", update);
    }, []);

    const columnData = useMemo(() => {
        if (photos.length === 0) return [];
        const cols: string[][] = Array.from({ length: columns }, () => []);
        for (let c = 0; c < columns; c++) {
            for (let i = 0; i < PHOTOS_PER_COLUMN; i++) {
                const idx = (c * PHOTOS_PER_COLUMN + i) % photos.length;
                cols[c].push(photos[idx]);
            }
        }
        return cols;
    }, [photos, columns]);

    // Each column scrolls at a different speed
    const speeds = [50, 65, 55, 60];

    if (photos.length === 0) return null;

    return (
        <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
            {/* Soft pink overlay to blend with background */}
            <div className="absolute inset-0 bg-gradient-to-b from-pink-100/30 via-pink-50/10 to-pink-100/30 z-10" />

            <div className="absolute inset-0 flex gap-2 sm:gap-3 px-2 sm:px-3 opacity-[0.9] blur-[1px]">
                {columnData.map((col, colIdx) => (
                    <div
                        key={colIdx}
                        className="flex-1 flex flex-col gap-2 sm:gap-3 photo-backdrop-column"
                        style={{
                            ["--scroll-duration" as string]: `${speeds[colIdx % speeds.length]}s`,
                        }}
                    >
                        {/* Triple photos for tall seamless loop */}
                        {[...col, ...col, ...col].map((photo, idx) => (
                            <div
                                key={`${colIdx}-${idx}`}
                                className="w-full rounded-lg sm:rounded-xl overflow-hidden flex-shrink-0"
                                style={{ aspectRatio: "3/4" }}
                            >
                                <img
                                    src={photo}
                                    alt=""
                                    loading="lazy"
                                    decoding="async"
                                    className="w-full h-full object-cover"
                                />
                            </div>
                        ))}
                    </div>
                ))}
            </div>
        </div>
    );
}
