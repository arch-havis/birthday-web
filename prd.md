# Birthday Celebration Website — PRD

> **Version:** 1.0  
> **Date:** March 3, 2026  
> **Deadline:** March 4, 2026  
> **Stack:** Astro.js · shadcn/ui · Tailwind CSS  
> **Deployment:** Vercel  

---

## 1. Executive Summary

### Problem Statement
There is no lightweight, reusable, single-page birthday web experience that combines a countdown, interactive candle-blowing (via phone shake), and a photo album reveal — all configurable through environment variables.

### Proposed Solution
A static Astro.js website with five sequential phases — **Countdown → Celebration → Cake & Candle → Photo Album → Final Message** — driven by animations, sound, and touch/motion interactions. All personalisation (name, date, age, photos, audio) is configured via `.env` and local files.

### Success Criteria
| # | KPI | Target |
|---|-----|--------|
| 1 | Lighthouse Performance score (mobile) | ≥ 90 |
| 2 | Time from deploy to live site | < 5 minutes (Vercel) |
| 3 | Personalisation effort | Change `.env` + drop photos & audio into `/public` — no code edits |
| 4 | Mobile interactivity | Shake-to-blow works on iOS Safari & Android Chrome |
| 5 | Full user flow completion | User can reach "Happy Birthday" screen in < 3 minutes |

---

## 2. User Experience & Functionality

### User Personas

| Persona | Description |
|---------|-------------|
| **Gift Giver** | A person who wants to send a unique digital birthday greeting. Configures env vars, drops photos/audio, deploys. |
| **Birthday Person** | Opens the link on their phone — experiences the countdown, blows out the candle, and browses the photo album. |

### User Flow (Sequential Phases)

```
Phase 1: COUNTDOWN
    │  Full-screen countdown timer to the birthday date/time
    │  Background: dark/starry theme
    │  Env-driven: BIRTHDAY_DATE, BIRTHDAY_NAME
    ▼
Phase 2: CELEBRATION TRANSITION
    │  Animated transition: confetti burst + balloon rise
    │  Background music starts playing (from /public/audio/)
    │  Duration: ~3–4 seconds auto-advance
    ▼
Phase 3: CAKE & CANDLE
    │  Centered birthday cake illustration/CSS art
    │  Animated flame on candle (CSS flicker)
    │  Desktop: click flame to blow out
    │  Mobile: shake phone to blow out (DeviceMotion API)
    │  Flame extinguish animation + smoke wisp
    ▼
Phase 4: PHOTO ALBUM
    │  Instruction text: "Tap the cake 3 times to see memories"
    │  On 3 taps → cake slides up, photo grid reveals
    │  Photos loaded from /public/photos/, randomised order
    │  Masonry/grid layout, infinite-scroll-style (load more on scroll)
    │  When all photos shown → auto-scroll to final section
    ▼
Phase 5: FINAL MESSAGE
    │  Full-screen: "Happy Birthday, {NAME}! 🎂"
    │  Large animated typography
    │  Age displayed: "You're {AGE} now!"
    │  Confetti loop in background
    └─ END
```

### User Stories & Acceptance Criteria

#### US-1: Countdown Timer
> *As a birthday person, I want to see a live countdown so I feel the anticipation.*

- **AC-1.1:** Countdown displays days, hours, minutes, seconds — updating every second.
- **AC-1.2:** If the birthday has already passed (or is now), skip directly to Phase 2.
- **AC-1.3:** Countdown target date is read from `PUBLIC_BIRTHDAY_DATE` env var (ISO 8601 format).
- **AC-1.4:** The birthday person's name is displayed, read from `PUBLIC_BIRTHDAY_NAME`.

#### US-2: Celebration Transition
> *As a birthday person, I want an explosive celebration when the countdown hits zero.*

- **AC-2.1:** Confetti particles animate across the screen (canvas or CSS).
- **AC-2.2:** Balloon SVGs float upward with staggered timing.
- **AC-2.3:** Background audio file begins playing (user interaction may be required for autoplay policy — show a "Tap to start" overlay if needed).
- **AC-2.4:** Audio file path: `/public/audio/birthday-song.mp3` (configurable filename via env is optional).
- **AC-2.5:** Transition auto-advances to Phase 3 after 3–4 seconds.

#### US-3: Cake & Candle Interaction
> *As a birthday person, I want to blow out the candle like a real birthday.*

- **AC-3.1:** Cake is rendered with CSS/SVG — visually recognisable as a birthday cake.
- **AC-3.2:** Candle has an animated flame (CSS keyframe flicker, orange/yellow glow).
- **AC-3.3:** On mobile, shaking the phone (DeviceMotion API, acceleration threshold ≥ 15 m/s²) triggers flame-out.
- **AC-3.4:** On desktop, clicking/tapping the flame triggers flame-out.
- **AC-3.5:** Flame-out animation: flame shrinks, opacity fades, small smoke wisp rises.
- **AC-3.6:** After flame-out, instruction text appears: *"Tap the cake 3 times to unlock memories 📸"*.

#### US-4: Photo Album
> *As a birthday person, I want to browse memorable photos in a fun layout.*

- **AC-4.1:** After 3 taps on the cake, the cake transitions out and a photo grid/masonry appears.
- **AC-4.2:** Photos are sourced from `/public/photos/` directory — all image files (`.jpg`, `.png`, `.webp`).
- **AC-4.3:** Photo order is randomised on each page load.
- **AC-4.4:** Photos load progressively as the user scrolls down (lazy loading).
- **AC-4.5:** Each photo has a subtle entrance animation (fade-in + slight scale).
- **AC-4.6:** Photo grid is responsive: 1 column on mobile, 2–3 columns on tablet/desktop.

#### US-5: Final Birthday Message
> *As a birthday person, I want a heartfelt ending that makes me smile.*

- **AC-5.1:** After the last photo, a full-viewport section displays:
  - **"Happy Birthday, {NAME}!"** — large, bold, animated text (scale-in or typewriter effect).
  - **"You're {AGE} now!"** — subtitle.
- **AC-5.2:** `{NAME}` from `PUBLIC_BIRTHDAY_NAME`, `{AGE}` from `PUBLIC_BIRTHDAY_AGE`.
- **AC-5.3:** Confetti continues looping in the background.

### Non-Goals (v1.0)
- No user authentication or login.
- No CMS or admin panel — configuration is purely `.env` + file system.
- No video support in the album (photos only).
- No multi-language / i18n support.
- No database or backend API.
- No gift registry or RSVP functionality.

---

## 3. Technical Specifications

### 3.1 Architecture Overview

```
┌─────────────────────────────────────────────┐
│              Astro.js (SSG)                 │
│                                             │
│  ┌─────────────┐    ┌───────────────────┐   │
│  │  .env file  │───▶│ astro.config.mjs  │   │
│  │             │    │ (publicEnvVars)    │   │
│  └─────────────┘    └───────────────────┘   │
│                                             │
│  ┌─────────────────────────────────────┐    │
│  │     src/pages/index.astro           │    │
│  │  ┌──────────┐  ┌────────────────┐   │    │
│  │  │ Countdown│  │ Celebration    │   │    │
│  │  │ (React)  │  │ (React+Canvas) │   │    │
│  │  ├──────────┤  ├────────────────┤   │    │
│  │  │ Cake     │  │ PhotoAlbum     │   │    │
│  │  │ (React)  │  │ (React)        │   │    │
│  │  ├──────────┤  ├────────────────┤   │    │
│  │  │ Final    │  │ AudioManager   │   │    │
│  │  │ (React)  │  │ (React ctx)    │   │    │
│  │  └──────────┘  └────────────────┘   │    │
│  └─────────────────────────────────────┘    │
│                                             │
│  /public/                                   │
│  ├── audio/birthday-song.mp3                │
│  └── photos/*.{jpg,png,webp}                │
│                                             │
└────────────────┬────────────────────────────┘
                 │ Build (astro build)
                 ▼
          Vercel (Static)
```

### 3.2 Project Structure

```
birthday-web/
├── .env                          # Birthday config
├── .env.example                  # Template for gift givers
├── astro.config.mjs
├── tailwind.config.mjs
├── package.json
├── tsconfig.json
├── public/
│   ├── audio/
│   │   └── birthday-song.mp3    # Background music file
│   └── photos/
│       ├── photo1.jpg            # Birthday photos
│       ├── photo2.jpg
│       └── ...
├── src/
│   ├── components/
│   │   ├── ui/                   # shadcn/ui components
│   │   ├── Countdown.tsx         # Phase 1: countdown timer
│   │   ├── Celebration.tsx       # Phase 2: confetti + balloons
│   │   ├── Cake.tsx              # Phase 3: cake + candle + shake
│   │   ├── PhotoAlbum.tsx        # Phase 4: photo grid
│   │   ├── FinalMessage.tsx      # Phase 5: happy birthday text
│   │   ├── AudioPlayer.tsx       # Background music controller
│   │   └── BirthdayApp.tsx       # Main orchestrator (phase state machine)
│   ├── hooks/
│   │   ├── useShake.ts           # DeviceMotion shake detection
│   │   └── useConfetti.ts        # Confetti animation hook
│   ├── lib/
│   │   ├── utils.ts              # shadcn utility (cn helper)
│   │   └── photos.ts             # Photo list import helper
│   ├── layouts/
│   │   └── Layout.astro          # Base HTML layout
│   ├── pages/
│   │   └── index.astro           # Single page entry
│   └── styles/
│       └── globals.css           # Tailwind base + custom animations
```

### 3.3 Environment Variables

```bash
# .env.example
PUBLIC_BIRTHDAY_NAME="John"          # Display name of the birthday person
PUBLIC_BIRTHDAY_DATE="2026-03-15T00:00:00"  # ISO 8601 countdown target
PUBLIC_BIRTHDAY_AGE="25"             # Age they are turning
```

- **Prefix:** `PUBLIC_` so Astro exposes them to client-side code.
- **Validation:** If any var is missing, show a developer-friendly error in the console and use fallback defaults.

### 3.4 Key Technical Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Rendering | SSG (Static Site Generation) | Pure static, zero server cost, fast TTFB on Vercel |
| UI Framework (Islands) | React via `@astrojs/react` | Required for shadcn/ui compatibility |
| Animations | CSS keyframes + canvas-confetti lib | Lightweight, GPU-accelerated |
| Shake Detection | DeviceMotion API | Native browser API, no library needed |
| Photo Discovery | Astro `import.meta.glob` on `/public/photos/` at build time | Avoids runtime file listing; generates a static manifest |
| Audio | HTML5 `<audio>` element | Simple, no library needed |
| Styling | Tailwind CSS + shadcn/ui | Rapid development, consistent design tokens |

### 3.5 Shake Detection Spec

```
Algorithm:
  1. Listen to `devicemotion` event
  2. Read accelerationIncludingGravity (x, y, z)
  3. Calculate magnitude: sqrt(x² + y² + z²)
  4. If magnitude > SHAKE_THRESHOLD (15 m/s²) → trigger
  5. Debounce: ignore subsequent shakes for 1 second

Permissions:
  - iOS 13+: Must call DeviceMotionEvent.requestPermission() on user gesture
  - Android: No permission needed
  - Desktop fallback: Click/tap on flame
```

### 3.6 Photo Loading Strategy

1. At **build time**, use `import.meta.glob('/public/photos/*')` to generate a list of photo paths.
2. Inject this list into the React component as a prop.
3. Shuffle the array client-side on mount using Fisher-Yates algorithm.
4. Render in batches of 6–8 photos; load the next batch on scroll (Intersection Observer).
5. Each `<img>` uses `loading="lazy"` and `decoding="async"`.

### 3.7 Audio Handling

- Audio file located at `/audio/birthday-song.mp3`.
- Due to browser autoplay policies, audio cannot start automatically.
- **Strategy:** Show a "Tap to celebrate 🎉" button overlay before Phase 2 begins. On tap, start audio via `audioRef.play()` and transition to celebration.
- Audio loops continuously until the user closes the page.
- Optional: mute/unmute button in the corner (shadcn `Button` with speaker icon).

### 3.8 Integration Points

| System | Integration | Notes |
|--------|------------|-------|
| Vercel | Deployment via `vercel` CLI or Git push | `astro build` output to Vercel static |
| Browser DeviceMotion API | Shake detection | iOS permission prompt required |
| Browser Web Audio / HTMLAudioElement | Background music | Autoplay workaround via user tap |

### 3.9 Security & Privacy

- **No data collection.** No analytics, cookies, or tracking.
- **Photos are static assets.** They are publicly accessible once deployed — gift giver should be aware.
- **No PII stored server-side** — all config is build-time only.
- If photos are sensitive, the gift giver should use Vercel's password protection (Pro feature) or a private link strategy.

---

## 4. Risks & Mitigation

| # | Risk | Impact | Likelihood | Mitigation |
|---|------|--------|------------|------------|
| 1 | iOS DeviceMotion permission denied | Candle can't be blown out via shake | Medium | Fallback: tap the flame directly; show "Tap to blow out" after 5s if no shake detected |
| 2 | Browser autoplay policy blocks audio | No birthday music | High | Require user tap before starting celebration (already in design) |
| 3 | Large photos slow initial load | Poor LCP, bad mobile experience | Medium | Recommend photo compression in `.env.example` docs; use `loading="lazy"`; limit display size via CSS |
| 4 | No photos in `/public/photos/` | Empty album, broken experience | Low | Show graceful fallback: "No photos yet!" and skip to Phase 5 |
| 5 | Env vars not set | Broken countdown / display | Low | Provide sensible defaults + console warnings |

---

## 5. Roadmap

### MVP (v1.0) — Due: March 4, 2026
- [x] All 5 phases functional
- [x] Env-driven configuration
- [x] Mobile shake detection with fallback
- [x] Local photo loading with randomisation
- [x] Background audio with user-initiated playback
- [x] Responsive design (mobile-first)
- [x] Deploy to Vercel

### v1.1 (Future — Optional)
- [ ] Custom theme colours via env vars
- [ ] Video support in album
- [ ] Custom message / greeting text via env
- [ ] Share button (Web Share API)
- [ ] Multiple audio tracks / playlist

### v2.0 (Future — Optional)
- [ ] CMS integration (e.g., Sanity/Contentful) for non-technical gift givers
- [ ] Guest book / message wall
- [ ] Multi-language support
- [ ] Analytics dashboard (privacy-respecting)

---

## 6. Dependencies & Package List

```json
{
  "dependencies": {
    "astro": "^5.x",
    "@astrojs/react": "^4.x",
    "@astrojs/tailwind": "^6.x",
    "react": "^19.x",
    "react-dom": "^19.x",
    "tailwindcss": "^4.x",
    "canvas-confetti": "^1.x",
    "class-variance-authority": "^0.7.x",
    "clsx": "^2.x",
    "tailwind-merge": "^2.x",
    "lucide-react": "^0.4x"
  }
}
```

---

## Appendix: .env.example

```bash
# ========================================
# Birthday Website Configuration
# ========================================

# The name of the birthday person (displayed on screen)
PUBLIC_BIRTHDAY_NAME="John"

# The birthday date & time (ISO 8601 format)
# Countdown will run until this moment
PUBLIC_BIRTHDAY_DATE="2026-03-15T00:00:00"

# The age they are turning
PUBLIC_BIRTHDAY_AGE="25"

# ========================================
# Files to provide:
# ========================================
# 1. Place birthday song at:    /public/audio/birthday-song.mp3
# 2. Place photos at:           /public/photos/ (any .jpg, .png, .webp)
# ========================================
```
