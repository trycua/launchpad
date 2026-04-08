<div align="center">
  <a href="https://cua.ai" target="_blank" rel="noopener noreferrer">
    <picture>
      <source media="(prefers-color-scheme: dark)" alt="Cua logo" width="150" srcset="img/logo_white.svg">
      <source media="(prefers-color-scheme: light)" alt="Cua logo" width="150" srcset="img/logo_black.svg">
      <img alt="Cua logo" width="500" src="img/logo_black.svg">
    </picture>
  </a>

  <br/>

  <a href="https://remotion.dev">
    <img src="https://img.shields.io/badge/Built%20with-Remotion-5851DB" alt="Built with Remotion">
  </a>
  <a href="https://github.com/trycua/launchpad/blob/main/LICENSE">
    <img src="https://img.shields.io/badge/License-MIT-green.svg" alt="MIT License">
  </a>
</div>

<br/>

A monorepo for creating product launch videos using **Remotion**, **Next.js**, and **TailwindCSS**. Built for teams who want to make videos with React instead of traditional video editors, now with a Codex-first workflow baked into the repo.

Works great with **Codex** for AI-assisted video development.

> [!NOTE]
> If you find this project useful, consider giving [Cua](https://github.com/trycua/cua) a star!

---

## Quick Start

```bash
# Install dependencies
pnpm install

# Create a new video project
pnpm create-video

# Open Remotion Studio
pnpm remotion

# Render video
pnpm render
```

---

## Project Structure

```
launchpad/
├── packages/
│   ├── shared/         # Reusable components (FadeIn, SlideUp, TextReveal)
│   └── assets/         # Brand assets (colors, fonts, sounds)
├── videos/
│   ├── _template/      # Template for new videos
│   └── cuabench/       # Example video project
├── scripts/
│   └── create-video.ts # CLI to scaffold new videos
└── docs/               # Documentation
```

---

## Packages

| Package | Description |
|---------|-------------|
| `@launchpad/shared` | Reusable Remotion components and hooks |
| `@launchpad/assets` | Brand colors, fonts, and sound effects |

---

## Example Video

The `videos/cuabench/` directory contains a complete example showing:

- Word-by-word text animations
- Terminal and code editor scenes
- Counter animations with easing
- Video transitions
- Sound effects and background music

```bash
pnpm --filter @launchpad/cuabench remotion
```

---

## Using with Codex

Codex should use this repo's built-in project memory and docs directly:

- Start with `AGENTS.md` for the project contract and working rules
- Use [Codex Workflow](./docs/CODEX_WORKFLOW.md) for prompting patterns and task flow
- Inspect `videos/cuabench/` before creating new scenes or abstractions
- Prefer `pnpm create-video` when starting a new package so the template remains the source of truth
- For a verified render smoke test, use `pnpm --filter @launchpad/cuabench exec remotion render CuaBenchFull --frames=0-5`

Example prompt:

> Create an intro scene with word-by-word text reveal, white text on a dark background, then register it in the full composition.

### Claude Compatibility

This repo previously documented a Claude Code workflow. That guidance is now legacy and should only be kept for compatibility if you still use Claude in parallel.

---

## Commands

| Command | Description |
|---------|-------------|
| `pnpm create-video` | Create a new video project |
| `pnpm remotion` | Open Remotion Studio |
| `pnpm dev` | Start Next.js preview |
| `pnpm render` | Render video locally |
| `pnpm build` | Build all packages |

---

## Runtime

- Node.js: `20+` supported, `20 LTS` recommended, via [`.nvmrc`](/Users/pablomeneses/Documents/Codex/Trycua/.nvmrc) when available
- pnpm: `9.x`

---

## Resources

- [Getting Started](./docs/GETTING_STARTED.md)
- [Creating Videos](./docs/CREATING_VIDEOS.md)
- [Codex Workflow](./docs/CODEX_WORKFLOW.md)
- [Shared Components](./docs/SHARED_COMPONENTS.md)
- [Remotion Documentation](https://remotion.dev/docs)

---

## Contributing

Contributions are welcome! Please see our contributing guidelines.

---

## License

MIT License - see [LICENSE](./LICENSE) for details.