<div align="center">

# Gemini Mindspace

**Real-time 3D Consciousness Space & Spatial Memory Graph for Gemini AI.**  
Fly through a living WebGL/GLSL environment in first-person, converse with an embodied AI core, and watch concepts crystallize into interconnected 3D memory prefabs with selective bloom and IndexedDB persistence.

![TypeScript](https://img.shields.io/badge/TypeScript-5%2F7-3178c6?style=flat-square)
![Three.js](https://img.shields.io/badge/3D-Three.js%20%2B%20Custom%20GLSL-000000?style=flat-square)
![React](https://img.shields.io/badge/UI-React%2019-61dafb?style=flat-square)
![Gemini](https://img.shields.io/badge/AI-%40google%2Fgenai%20Structured%20Output-4285F4?style=flat-square)

</div>

---

## Highlights

- **Custom 3D Engine (`src/engine/`)**
  - **Selective UnrealBloom Pipeline:** Dual-composer (`bloomComposer` + `finalComposer` with custom `BLOOM_COMPOSITE_SHADER`) for crisp glowing memory cores without washing out the HUD or backdrop.
  - **Reactive Atmosphere & Avatar Core (`AvatarCore.ts`, `ReactiveEnvironment.ts`):** Dynamic geometry (`icosahedron`, `torusKnot`, etc.), pulse rate, color palette, and a **16,000-particle** `ThoughtParticleField` driven directly by AI emotional/topic state.
  - **Deterministic Spatial Layout (`src/spatial/`):** Force-relaxed 3D memory placement and semantic edge linking (`memoryLayout.ts`, `worldReducer.ts`) — the LLM supplies high-level `WorldDirective` JSON while the client guarantees collision-free spatial geometry.
- **First-Person Flight & Inspection (`DesktopInputController.ts`)**
  - Pointer-lock WASD / Space / Shift 3D flight around the core, crosshair raycasting onto memory nodes, and instant switch between **Explore** and **Dialogue** modes.
- **Gemini Structured Output + Offline Simulation (`src/protocols/`)**
  - Uses `@google/genai` with strict JSON `responseSchema` (`{ reply, directive }`), plus a built-in **Local Simulation Mode** so the 3D mindspace works immediately even without an API key.
- **Local Persistence & Snapshot Portability (`src/storage/worldStorage.ts`)**
  - Automatically persists world state, memory graph, camera pose, and chat history in **IndexedDB** with JSON export/import snapshots.

---

## Controls

| Action | Input |
| :--- | :--- |
| **Fly / Strafe** | `W` `A` `S` `D` |
| **Ascend / Descend** | `Space` / `Shift` |
| **Look Around** | Mouse (Pointer Lock in Explore mode) |
| **Inspect / Recall Node** | Click targeted 3D memory node |
| **Toggle Dialogue / Settings** | HUD buttons or `Esc` |

---

## Project Structure

```text
gemini-mindspace/
├── src/
│   ├── engine/               # Three.js engine, GLSL shaders, selective bloom, particles, FPS input
│   ├── protocols/            # @google/genai client & strict WorldDirective schema validator
│   ├── spatial/              # Deterministic 3D memory layout relaxation & world state reducer
│   ├── storage/              # IndexedDB persistence, seed snapshot, JSON import/export
│   ├── components/           # HudOverlay, DialogueDrawer, MemoryInspector, SettingsModal
│   ├── types/                # Core TypeScript types (WorldSnapshot, AtmosphereState, MemoryNode)
│   └── App.tsx
├── tests/                    # Vitest unit tests (memoryLayout, worldDirective)
├── .env.example              # Optional VITE_GEMINI_API_KEY template
└── vite.config.ts
```

---

## Quick Start

```bash
npm install

# Optional: configure a default Gemini API key (or enter it in the in-app Settings modal)
cp .env.example .env

# Start Vite dev server
npm run dev
```

### Scripts & Verification

```bash
npm run typecheck   # TypeScript check (tsc --noEmit)
npm test            # Run Vitest unit tests
npm run build       # Production bundle (tsc --noEmit && vite build)
```
