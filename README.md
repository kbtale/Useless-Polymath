# Useless Polymath

https://github.com/user-attachments/assets/08d9f525-e185-4c3d-8a02-507535352181

🔗 **[useless-polymath.carlosblog.com](https://useless-polymath.carlosblog.com)**

[![React](https://img.shields.io/badge/React-19-blue?logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-7-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8-purple?logo=vite)](https://vite.dev/)
[![Sass](https://img.shields.io/badge/Sass-1.105-pink?logo=sass)](https://sass-lang.com/)
[![i18next](https://img.shields.io/badge/i18next-26-green)](https://www.i18next.com/)
[![License](https://img.shields.io/badge/License-MIT-yellow)](LICENSE)
[![Tests](https://img.shields.io/badge/Tests-200%2B-green)](https://github.com/kbtale/Useless-Polymath/actions)

## What is Useless Polymath?

An interactive skill trainer and reference workbench with 24 modules for practicing mental math, base conversions, ciphers, chronometry, and technical systems. Every module ships as a live visualizer with step-by-step plain-language explanations, a practice drill with persistent streak tracking, and an interactive guide, in 3 languages and 4 visual themes.

## Features

- 24 interactive modules across 7 domains, plus a Daily Polymath Gauntlet and Smart Review / 60s Blitz mode.
- 3 modes per module: Visualizer (with live step-by-step breakdowns), Practice, and Guide (interactive walkthrough on first visit with a Full Text toggle).
- Persistent streak tracking, high scores, activity heatmap, achievements, and JSON backup import/export.
- 4 visual themes (Mono, Wellfound, Ori, Motherduck).
- 3 languages (English, Spanish, Italian) with automatic browser language detection.
- Keyboard-first navigation (`Ctrl+K` / `Cmd+K` Command Palette), Web Audio Morse playback, and offline PWA support.
- Lazy-loaded code splitting and responsive desktop, tablet, and mobile layouts.

## Modules

The application is structured into the following domains:

| Domain | Modules | Count |
| :--- | :--- | :--- |
| Chronometry | Doomsday Algorithm, Time Zones, Moon Phases, Calendar Ordinals | 4 |
| Logic | Binary, Hexadecimal, Bitwise Operations, Roman Numerals, Rule of 72, EAN-13, Luhn Algorithm | 7 |
| Cryptography | Caesar Cipher, Morse Code, NATO Alphabet, Braille, Semaphore | 5 |
| Science | Periodic Table, Thermodynamics | 2 |
| Electronics | Resistor Codes | 1 |
| Games | Card Counting | 1 |
| Networks | Subnetting, Storage Units, Color Theory, ASCII | 4 |

Each module supports:

1. **Visualizer**: An interactive tool with a live step-by-step explanation of how the answer is calculated.
2. **Practice**: Practice drills with persistent streak and telemetry recording.
3. **Guide**: An interactive step-by-step walkthrough with checkpoints on first visit and a full reference text view.

## Architecture

- **Core Framework**: React 19, TypeScript, Vite 8.
- **Styling**: SCSS Modules (`*.module.scss`) with 4 token-driven themes via CSS custom properties and container-query responsive layouts.
- **Internationalization**: i18next with HTTP backend, automatic browser locale detection, and per-module namespace lazy loading (`en`/`es`/`it`).
- **Testing**: Vitest with 200+ tests across domain logic, UI accessibility, persistence, and locale parity.
- **CI/CD**: GitHub Actions quality gates with GitHub Pages deployment.
- **Linting**: Biome.

## Getting Started

### Installation

```bash
npm install --ignore-scripts
```

### Development Server

Start the local developer environment with:

```bash
npm run dev
```

### Production Build

Compile and validate type-safety before bundling:

```bash
npm run build
```

## Contributing

Contributions are welcome. Read the [contribution guidelines](CONTRIBUTING.md) before opening an issue or pull request.

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file.
