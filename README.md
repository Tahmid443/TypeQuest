# TypeQuest

**A free, offline-first, gamified desktop typing tutor for Windows.**

TypeQuest helps you learn touch typing from the ground up — finger placement, home row, all 26 letters, capitals, numbers, symbols, and eventually full sentences — through a structured 10-phase academy, a flexible practice studio, two typing arcade games, and a balanced reward system built around one principle:

> **Accuracy first, speed second.**

No account. No internet connection required. No subscriptions. No telemetry. Your progress lives in a single local folder on your PC.

---

## Table of Contents

- [Features](#features)
- [Download](#download)
- [Verifying your download](#verifying-your-download)
- [Getting started](#getting-started)
- [The Typing Academy](#the-typing-academy)
- [Reward system](#reward-system)
- [Typing Arcade](#typing-arcade)
- [Daily Challenges](#daily-challenges)
- [Achievements](#achievements)
- [Statistics](#statistics)
- [Settings & data management](#settings--data-management)
- [Privacy & offline guarantees](#privacy--offline-guarantees)
- [Screenshots](#screenshots)
- [Tech stack](#tech-stack)
- [Development](#development)
- [Running tests](#running-tests)
- [Building the installer](#building-the-installer)
- [Project structure](#project-structure)
- [FAQ](#faq)
- [License](#license)

---

## Features

- **10-phase Typing Academy** — from keyboard fundamentals to professional long-form typing. Lessons unlock progressively; phases unlock with gems you earn.
- **Interactive finger-placement tutorial** — an animated US QWERTY keyboard with per-finger color zones, a moving finger indicator, and guided per-key practice.
- **Practice Studio** — type arbitrary text with live WPM, accuracy, and progress. Every session is saved to your history.
- **Typing Arcade** — *Falling Words* and *Time Attack* minigames, fully offline, with their own scoring and rewards.
- **Daily Challenges** — one deterministic challenge per calendar day, tied to your configurable daily typing goal.
- **Achievements** — 14 unlockables, from "First Lesson" to "Academy Graduate".
- **Detailed statistics** — WPM and accuracy trends over Today / 7 days / 30 days / All time.
- **Streak tracking** — practice on consecutive days to build a streak.
- **Backup & restore** — export your entire profile as a single JSON file; import it on any machine.
- **Fully offline** — no network calls are made at any point.
- **One profile, no login** — progress is stored per Windows user account.

---

## Download

> **Requires Windows 10 or 11 (64-bit).**

[![Download for Windows](https://img.shields.io/badge/Download-TypeQuest%20Installer-8B5CF6?style=for-the-badge&logo=windows)](https://github.com/YOUR_USERNAME/typequest/releases/latest/download/TypeQuest%20Setup%201.0.0.exe)

**[⬇ Download TypeQuest Setup 1.0.0 (.exe)](https://github.com/YOUR_USERNAME/typequest/releases/latest/download/TypeQuest%20Setup%201.0.0.exe)**

Also available on the [Releases page](https://github.com/YOUR_USERNAME/typequest/releases), where you can browse previous versions and see release notes.

### System requirements

| Requirement | Detail |
|---|---|
| Operating system | Windows 10 / 11 (64-bit) |
| Disk space | ~180 MB |
| RAM | 200 MB free |
| Internet | **Not required** to run the app |
| Admin rights | Not required (installs per-user by default) |

### ⚠️ About the SmartScreen warning

The installer is **not code-signed**, so Windows Defender SmartScreen may show a blue "Windows protected your PC" dialog the first time you run it. This is expected for any unsigned open-source installer.

Click **More info → Run anyway** to proceed.

---

## Verifying your download

Every release is published with a SHA-256 checksum so you can confirm the file wasn't corrupted or tampered with during download.

**TypeQuest Setup 1.0.0 — SHA-256:**

```
b527fd830d00abc8e20aaa810efdd0bfcd2b74a35d566a749e260317402b24b4
```

**How to verify on Windows:**

Open PowerShell in the folder where you saved the installer, then run:

```powershell
Get-FileHash "TypeQuest Setup 1.0.0.exe" -Algorithm SHA256
```

The `Hash` line it prints should match the checksum above **exactly** (case-insensitive). If it doesn't match, delete the file and download it again from the Releases page.

Alternative using `certutil`:

```powershell
certutil -hashfile "TypeQuest Setup 1.0.0.exe" SHA256
```

---

## Getting started

1. **Install** — run `TypeQuest Setup 1.0.0.exe`, follow the wizard, and launch TypeQuest from the Start Menu or desktop shortcut.
2. **Open the Dashboard** — it shows your current level, streak, gems, and the next lesson waiting for you.
3. **Click _Continue Learning_** to jump straight into your next Academy lesson.
4. **Follow the on-screen finger cues** — each lesson starts with a short explanation, then a practice stage, then a challenge stage. You need **90% accuracy** to pass a lesson.
5. **Earn gems and XP** as you go, spend gems to unlock new phases, and build a daily streak.

First launch creates your local profile automatically at:

```
%APPDATA%\TypeQuest\
```

There is no sign-up screen, no email, and no password.

---

## The Typing Academy

TypeQuest's Academy is a structured, 10-phase curriculum designed to take you from "I don't know where to put my fingers" to "I can type a long document accurately."

| Phase | Title | Focus |
|---:|---|---|
| 1 | Keyboard Fundamentals | Layout, posture, hand placement, finger responsibilities |
| 2 | Home Row | `A S D F` and `J K L ;` |
| 3 | Top Row | `Q W E R T Y U I O P` |
| 4 | Bottom Row | `Z X C V B N M , . /` |
| 5 | Capital Letters | Left and right Shift, capitalization |
| 6 | Numbers and Symbols | Number row, shifted symbols |
| 7 | Word Building | Common English vocabulary |
| 8 | Sentences and Paragraphs | Punctuation, reading while typing |
| 9 | Speed Training | 20, 30, 40, 50 WPM exercises |
| 10 | Professional Typing | Long-form documents, final examination |

### How lessons work

Every lesson has the same rhythm:

1. **Introduction** — what you'll learn and why it matters.
2. **Practice** — type the practice text with the virtual keyboard guiding you.
3. **Challenge** — a shorter, unguided text. You must hit **≥ 90% accuracy** to pass.
4. **Result** — accuracy, net WPM, correct characters, and mistakes.

If you don't pass, you can retry the challenge immediately. If you do pass, you get the reward (see below) and the next lesson unlocks.

### Unlocking rules

- **Phase 1 is free.**
- **Later phases** require that you have **completed the previous phase** and have **enough gems** to pay the phase's unlock cost (20–80 gems depending on the phase).
- **Lessons inside a phase unlock one at a time** — the second lesson opens when the first is done, and so on.
- If a phase is locked, the Academy page shows **why**: either "Complete the previous phase first" or "Need N more gems".

You can never pay for or open something you haven't met the requirements for.

---

## Reward system

Every completed lesson, passed challenge, or completed game feeds into a balanced reward loop.

### Gems from accuracy

| Accuracy | Gems |
|---:|---:|
| Below 90% | 0 |
| 90% – 94.99% | 10 |
| 95% – 97.99% | 15 |
| 98% – 100% | 20 |

### Bonus rewards

| Event | Reward |
|---|---|
| Perfect lesson | **+5 gems** |
| Daily challenge completion | **+15 gems** |
| Phase completion | **+50 gems** |
| New personal WPM record | **+10 gems** |
| Achievement unlock | XP (and sometimes gems) |

### Fairness rules

- First-time lesson completion rewards are granted **once**. Replays may improve your best accuracy or WPM, but don't re-award gems or full XP.
- Every gem change is recorded in a **transaction history** stored with your profile — so gem totals are auditable.
- Phase unlock costs are charged **once** per phase. Reopening a phase you've already paid for never charges again.

### XP and levels

XP accumulates from lessons, games, and achievements. Your **level** follows a simple curve:

| Level | Total XP required |
|---:|---:|
| 1 | 0 |
| 2 | 100 |
| 3 | 300 |
| 4 | 600 |
| 5 | 1000 |

The topbar always shows your current level and how far you are into the next one.

---

## Typing Arcade

Two offline games, both playable from the **Arcade** tab:

### Falling Words
Words drift down the screen. Type each word and press **Space** or **Enter** to destroy it before it reaches the bottom. Miss three words and the game ends. The pace ramps up as you play.

### Time Attack
Sixty seconds on the clock. One word at a time, type it and press **Space**. Each correct word spawns the next. When the timer hits zero, your score, accuracy, and WPM are tallied.

Both games:

- Work **completely offline**
- Save your result to `history.json` so it shows up in Statistics
- Award XP and a small gem bonus based on accuracy
- Trigger the same achievement checks as lessons

---

## Daily Challenges

Every calendar day, TypeQuest picks a challenge for you from a small template pool. The choice is deterministic, so the same date always produces the same challenge.

Typical challenges include:

- **Warm Up** — type 100 words today.
- **Precision** — hit 95% accuracy or higher in any session.
- **Steady Pace** — reach 30 WPM in any session.
- **Dedicated** — practice for your configured daily goal (in minutes).
- **Learn Something** — complete any 1 lesson.

The current challenge, its description, and a progress bar are shown on the **Challenges** page. When the goal is met, a **Claim Reward** button appears (+15 gems, +20 XP, one claim per day).

Challenges are computed **entirely from your local history and system clock** — there's no server deciding what you get today.

---

## Achievements

Fourteen achievements are defined, each with its own unlock condition and XP reward.

| Achievement | Unlock condition |
|---|---|
| First Lesson | Complete your first lesson |
| Ten Lessons | Complete 10 lessons |
| Fifty Lessons | Complete 50 lessons |
| Hundred Lessons | Complete 100 lessons |
| First Phase Completed | Finish any phase |
| 20 / 30 / 40 / 50 WPM | Reach that net WPM |
| 95% Accuracy | Hit 95% accuracy in a session |
| 100% Accuracy | Hit 100% accuracy in a session |
| 7-Day Streak | Practice 7 days in a row |
| 30-Day Streak | Practice 30 days in a row |
| Academy Graduate | Complete all 10 phases |

See your full list, with locked/unlocked state, on the **Achievements** page.

---

## Statistics

The **Statistics** page computes a summary of your history on demand, filtered by:

- **Today**
- **Last 7 days**
- **Last 30 days**
- **All time**

For the selected range you get:

- Session count
- Average WPM, best WPM
- Average accuracy, best accuracy
- Total characters typed
- Per-source breakdown (lessons vs. games vs. practice)
- A **daily WPM bar chart** — each bar is one day's average net WPM

Everything is aggregated from your local `history.json` — nothing is computed server-side.

---

## Settings & data management

The **Settings** page controls:

### Appearance
- **Accent color** — applies to the sidebar highlight, topbar gem counter, and Level chip.
- *(Light theme is on the roadmap; dark only for now.)*

### Typing
- **Show virtual keyboard** — turns the on-screen keyboard guide on or off in Practice and Lesson screens.
- **Sound effects**, **Keypress sound**, **Error sound** — reserved for the audio system, currently stored but not yet wired to samples.

### Learning
- **Daily typing goal (minutes)** — used by the "Dedicated" daily challenge template and shown on the Challenges page.

### Data management
- **Export backup (.json)** — downloads a single file containing your progress, history, and settings.
- **Import backup** — restores from a backup file, overwriting your current profile after confirmation.
- **Reset progress** — clears progress and history, keeping settings, after a confirmation dialog.

### Where your data lives

Everything TypeQuest knows about you is in **four plain JSON files**:

| File | Contents |
|---|---|
| `%APPDATA%\TypeQuest\progress.json` | XP, gems, streak, completed lessons/phases, lesson records, personal records, achievements, gem transaction log |
| `%APPDATA%\TypeQuest\history.json` | Every completed session (lessons, practice, games) |
| `%APPDATA%\TypeQuest\settings.json` | Appearance, typing, learning preferences |
| `%APPDATA%\TypeQuest\backups\` | Optional backups made from the app |

You can open any of them in a text editor — they're pretty-printed JSON, not a binary database.

---

## Privacy & offline guarantees

TypeQuest is built to be private and offline by design:

- **No account, no login, no registration.**
- **No network requests** — the app never contacts any server, including for telemetry, analytics, or updates.
- **No code telemetry or crash reporting.**
- **No keyboard monitoring** — input is only read while you're on an active typing screen inside the app.
- **No cloud database, no remote backend.**
- **No personal information is collected or stored.**
- **One local profile per Windows user account.**

If you ever want to take your data with you, use **Settings → Export backup**; it produces a single self-contained JSON file.

---

## Screenshots

> *(Add screenshots here once you have a couple you like. Suggested set: Dashboard, Academy lesson, Virtual Keyboard, Statistics, Arcade.)*

```
![Dashboard](docs/screenshots/dashboard.png)
![Academy](docs/screenshots/academy.png)
![Practice](docs/screenshots/practice.png)
![Statistics](docs/screenshots/statistics.png)
```

---

## Tech stack

| Layer | Technology |
|---|---|
| Desktop shell | **Electron** with `contextIsolation: true`, `nodeIntegration: false` |
| Frontend | **React** + **TypeScript** |
| Bundler | **Vite** via **electron-vite** |
| Styling | **Tailwind CSS v4** |
| Animation | **Motion** (Framer Motion) |
| Icons | **Lucide React** |
| State | **Zustand** (small stores, no Redux boilerplate) |
| Storage | **Plain JSON files** managed by the Electron main process |
| Tests | **Vitest** (unit), **Playwright** (planned E2E) |
| Packaging | **electron-builder** (NSIS installer) |

All dependencies are **free and open-source**. There are no paid APIs, no cloud services, and no remote backends.

### Architecture in one diagram

```
React Renderer
      │  (window.typequest.storage.*)
      ▼
Preload bridge (contextBridge)
      │  (IPC: storage:read / storage:write)
      ▼
Electron main process
      │
      ▼
%APPDATA%\TypeQuest\{progress,settings,history}.json
```

Only a **narrow preload API** is exposed to the renderer — no filesystem access, no `child_process`, no arbitrary IPC. The main process validates every IPC request and rejects unknown filenames or malformed payloads.

---

## Development

### Prerequisites

- **Node.js** v22.17 or newer
- **npm** v10.9 or newer
- **Git** (any recent version)
- **Windows 10/11** for the packaged build; macOS and Linux work for development

### Clone and run

```powershell
git clone https://github.com/YOUR_USERNAME/typequest.git
cd typequest
npm install
npm run dev
```

`npm run dev` launches the app with Vite hot-reload for the renderer and automatic rebuild for the main and preload processes.

### Available scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the app in development mode |
| `npm run build` | Typecheck and compile into `out/` |
| `npm run build:win` | Build the Windows installer into `release/` |
| `npm run typecheck` | Run TypeScript checks for main, preload, and renderer |
| `npm run lint` | Run ESLint |
| `npm run format` | Run Prettier |
| `npm run test` | Run the Vitest unit suite |

---

## Running tests

```powershell
npm run test
```

The suite covers the pure logic layers that the UI depends on:

- **`typing-engine.test.ts`** — keystroke accounting, accuracy formula, gross/net WPM boundaries, Backspace handling, Shift and modifier handling.
- **`reward-engine.test.ts`** — gem thresholds at 89.99% / 90% / 95% / 98% / 100%, first-completion vs. replay rewards.
- **`xp-engine.test.ts`** — level curve and progress-within-level math.
- **`progress-engine.test.ts`** — streak logic (same day, consecutive day, gap, first-ever session).
- **`achievements.test.ts`** — unlock conditions, no double-unlock.
- **`course-engine.test.ts`** — phase availability, lesson unlocking, phase completion.
- **`fingerMap.test.ts`** — finger-to-key mapping for all rows and shifted symbols.
- **`storage.service.test.ts`** — atomic write, default-on-first-read, corrupted-file recovery.

If you're contributing a change to one of these engines, add a test for it. The UI is intentionally thin; correctness lives in the engines.

---

## Building the installer

```powershell
npm run build:win
```

This runs three steps in sequence:

1. **Typecheck** the whole project (`tsc --noEmit` for main, preload, renderer).
2. **Compile** the renderer and main/preload into `out/` via `electron-vite build`.
3. **Package** an NSIS installer into `release/` via `electron-builder`.

When it finishes, look in `release/`:

```
release/
├── TypeQuest Setup 1.0.0.exe    ← the installer
├── win-unpacked/                 ← portable unpacked build
└── latest.yml
```

Double-click `TypeQuest Setup 1.0.0.exe` to install.

The installer is configured in `electron-builder.yml`:

- NSIS, assisted (not one-click) — the user can choose the install directory.
- Desktop and Start Menu shortcuts are created.
- The per-user install means admin rights are not required.
- The final `.exe` is not code-signed; users will see a SmartScreen prompt the first time.

> **Never commit the `release/` folder to Git.** The installer is distributed through GitHub Releases instead. The repository's `.gitignore` excludes `release/` and `out/` for exactly this reason.

---

## Project structure

```
typequest/
├── build/                            # Icons and entitlements for electron-builder
│   ├── icon.ico
│   ├── icon.icns
│   ├── icon.png
│   └── entitlements.mac.plist
│
├── resources/
│   └── icon.png                      # Runtime window icon
│
├── src/
│   ├── main/                         # Electron main process
│   │   ├── index.ts                  # Window creation, app lifecycle
│   │   ├── ipc/
│   │   │   └── storage.ipc.ts        # IPC handlers for storage:read / storage:write
│   │   └── services/
│   │       └── storage.service.ts    # Atomic JSON read/write + defaults + recovery
│   │
│   ├── preload/
│   │   ├── index.ts                  # Exposes window.typequest.storage.* to renderer
│   │   └── index.d.ts
│   │
│   └── renderer/src/
│       ├── assets/                   # Tailwind entry, SVGs
│       ├── components/
│       │   ├── games/
│       │   │   ├── FallingWords.tsx
│       │   │   ├── GameResult.tsx
│       │   │   └── TimeAttack.tsx
│       │   ├── AchievementToast.tsx
│       │   ├── FingerIndicator.tsx
│       │   ├── GuidedTutorial.tsx
│       │   ├── LessonPlayer.tsx
│       │   ├── Versions.tsx
│       │   └── VirtualKeyboard.tsx
│       ├── core/                     # Pure logic, no React
│       │   ├── achievements.ts
│       │   ├── course-engine.ts
│       │   ├── daily-challenge.ts
│       │   ├── progress-engine.ts
│       │   ├── reward-engine.ts
│       │   ├── statistics-engine.ts
│       │   ├── typing-engine.ts
│       │   └── xp-engine.ts
│       ├── data/
│       │   ├── lessons.json          # All 10 phases' lessons (bundled, offline)
│       │   └── phases.json
│       ├── features/tutorials/
│       │   ├── fingerMap.ts          # Key → finger assignment + colors
│       │   ├── keyboardLayout.ts     # Row/indent/width layout for the virtual keyboard
│       │   └── tutorialSteps.ts      # Guided tutorial scripts
│       ├── pages/
│       │   ├── Academy.tsx
│       │   ├── Achievements.tsx
│       │   ├── Arcade.tsx
│       │   ├── DailyChallenges.tsx
│       │   ├── Dashboard.tsx
│       │   ├── Practice.tsx
│       │   ├── Settings.tsx
│       │   └── Statistics.tsx
│       ├── types/
│       │   └── history.ts            # Session record shape
│       ├── App.tsx                   # Sidebar + topbar + router
│       ├── env.d.ts                  # window.typequest typing
│       └── main.tsx                  # React root
│
├── tests/                            # Vitest suites, one per engine
├── electron-builder.yml              # Windows installer config
├── electron.vite.config.ts           # Electron + Vite + Tailwind config
├── tsconfig.json
├── tsconfig.node.json
├── tsconfig.web.json
├── eslint.config.mjs
└── package.json
```

---

## FAQ

**Do I need an internet connection to use TypeQuest?**
No. Once installed, TypeQuest never makes a network request. Lessons, games, challenges, achievements, and statistics all work offline.

**Do I need to create an account?**
No. There are no accounts. On first launch, a local profile is created automatically for your Windows user account.

**Where is my progress stored?**
In `%APPDATA%\TypeQuest\` — specifically `progress.json`, `history.json`, and `settings.json`. You can back them up by copying that folder, or by using **Settings → Export backup** inside the app.

**Can I use TypeQuest on another computer?**
Yes, by transferring your backup file. Install TypeQuest on the new machine, open **Settings → Import backup**, and select the `.json` file. Your progress, history, and settings will be restored.

**Why does Windows show a "Windows protected your PC" warning?**
Because the installer isn't code-signed. Signing certificates cost money and TypeQuest is a free project. Click **More info → Run anyway** to continue. This warning is normal for unsigned open-source Electron apps.

**Is this a demo or a full application?**
It's a complete application. All ten phases of the Academy are present, both arcade games are playable, daily challenges and achievements are live, statistics are computed from your real history, and the installer creates a working Windows desktop app.

**Is my data sent anywhere?**
No. There is no backend, no analytics, and no telemetry. Every byte of your progress lives on your own disk.

**How do I uninstall TypeQuest?**
Use **Settings → Apps → Installed apps** on Windows and remove "TypeQuest". Optionally, delete `%APPDATA%\TypeQuest\` to remove your progress data as well.

---

## License

This project is released under the **MIT License** — see [`LICENSE`](./LICENSE) for details.

You're free to use, modify, and redistribute TypeQuest for personal or commercial purposes, provided the original copyright notice is preserved.

---

## Acknowledgements

- **[Electron](https://www.electronjs.org/)** — the desktop runtime
- **[electron-vite](https://electron-vite.org/)** — Vite + Electron scaffolding
- **[React](https://react.dev/)**, **[TypeScript](https://www.typescriptlang.org/)**, **[Vite](https://vitejs.dev/)**
- **[Tailwind CSS](https://tailwindcss.com/)** — styling
- **[Motion](https://motion.dev/)** — animations
- **[Lucide](https://lucide.dev/)** — icons
- **[Zustand](https://zustand-demo.pmnd.rs/)** — lightweight state
- **[Vitest](https://vitest.dev/)** — unit tests
- **[electron-builder](https://www.electron.build/)** — Windows installer

---

<p align="center">
  <strong>Accuracy first. Speed second.</strong><br/>
  <em>Built with ❤️ as a free, offline-first desktop typing tutor.</em>
</p>
