// Photo list generated at build time via import.meta.glob
const photoModules = import.meta.glob<{ default: string }>(
    "/public/photos/*.{jpg,jpeg,png,webp,gif}",
    { eager: true, query: "?url", import: "default" }
);

// Extract just the public URLs
export function getPhotoList(): string[] {
    return Object.keys(photoModules).map((path) => {
        // Convert /public/photos/x.jpg → /photos/x.jpg
        return path.replace(/^\/public/, "");
    });
}

// Fisher-Yates shuffle
export function shuffleArray<T>(array: T[]): T[] {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}
