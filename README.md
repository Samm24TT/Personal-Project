<img src="public/favicon.svg" alt="Anybeat logo" width="96">

# Anybeat

**A 4-lane browser rhythm game.** Drop in any MP3, and the game finds the beats and turns the song into a level. Every song gets its own gig poster, and your run is printed on it at the end.

▶ **[Play it live on Vercel](https://personal-project-xi-coral.vercel.app/)**

---

## 📸 Screenshots

| Start Screen | Gameplay |
|:---:|:---:|
| ![Start](screenshots/start-screen.png) | ![Gameplay](screenshots/game-play.png) |

---

## 🎮 How to Play

You need a keyboard to play.

1. **Drop an MP3** anywhere on the page, or click **Choose a song**
2. **Wait a moment** while the game finds the beats
3. **Press the key** when a note fills the outline on the hit line:

| Key | Note |
|:---:|------|
| **D** | Pink circle |
| **F** | Yellow triangle |
| **J** | Teal diamond |
| **K** | White burst |

Press **Space** to pause. In **Settings** you can change how fast the notes fall and turn hit particles off.

### Scoring

| Result | Timing | Points |
|--------|--------|--------|
| **Perfect** | Within 50 ms | 100 |
| **Good** | Within 120 ms | 50 |
| **Miss** | Later, or not at all | 0, and your combo resets |

Every 10 hits in a row add another 0.5x to your score multiplier.

---

## ✨ Features

- 🎧 **Any MP3 becomes a playable level** — beat detection via Web Audio API
- 🖥️ **Runs entirely in the browser** — your song never leaves your computer, and there is no signup
- 🌗 **Light to dark** — the poster is light while you get ready and turns dark when the song starts
- 🔷 **A shape for every lane** — tell notes apart by shape as well as colour
- 🖨️ **Results poster** — your score beside a print of every note: solid if you hit it, an outline if you missed
- ⭐ **Personal bests** — your best score for each song is saved in your browser, and the song is recognised when you upload it again
- 🌏 **Titles in any language** — long and non-Latin song names resize to fit

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | React 19 + Vite 8 |
| Rendering | HTML5 Canvas (lanes and results print) |
| Audio | Web Audio API (AnalyserNode, beat detection) |
| Styling | Plain CSS |
| Fonts | Dela Gothic One, Familjen Grotesk (self-hosted) |
| Testing | Vitest |
| Storage | localStorage (settings and personal bests) |
| Hosting | Vercel (static deploy, `vite build`) |

---

## 🚀 Run Locally

```bash
# Clone the repo
git clone https://github.com/Samm24TT/Personal-Project.git
cd Personal-Project

# Install dependencies
npm install

# Start dev server
npm run dev

# Run the tests and lint
npm test
npm run lint

# Build for production
npm run build
```

---

## 📁 Project Structure

```
src/
├── main.jsx             # Vite entry point
├── App.jsx              # Switches between upload and game
├── index.css            # Fonts, colours and shared styles
├── constants.js         # Timing windows, scoring, lane config
├── components/          # Upload, settings, gameplay and results screens
├── engine/              # Beat detection, scoring, input, canvas drawing + tests
└── assets/fonts/        # Self-hosted fonts and their licences

mockups/                 # Design mockups that led to the current look
screenshots/             # Images for this README and the slides

.claude/
├── skills/rhythm-game/SKILL.md    # Claude Code skill for rhythm game dev
└── agents/beatmap-generator.md    # Claude Code agent for beat detection
.mcp.json                           # MCP filesystem server config
```

---

## 🤖 Built with Claude Code

This project was built as a ch-3 personal project using Claude Code. It demonstrates:
- **MCP** — `.mcp.json` filesystem server for reading/writing project files
- **Skill** — `.claude/skills/rhythm-game/SKILL.md` with game dev patterns
- **Agent** — `.claude/agents/beatmap-generator.md` for Web Audio API beats

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

The fonts in `src/assets/fonts` are licensed separately under the SIL Open Font License.

---

## ⭐ Support

If you find this project interesting, give it a star — it helps show this is a real, shared project.

---

*Built by [@Samm24TT](https://github.com/Samm24TT)*
