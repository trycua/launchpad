# Launchpad for Codex

## Project Purpose
- `launchpad` is a `pnpm` + `turbo` monorepo for building product launch videos with Remotion, Next.js, TypeScript, and Tailwind.
- The primary Codex goal in this repository is to create, edit, preview, and render video packages under `videos/` without breaking shared packages or the video scaffolding flow.

## Confirmed Stack
- Runtime baseline: Node.js 20+, with Node 20 LTS recommended
- Package manager: `pnpm@9`
- Monorepo runner: `turbo`
- Language: TypeScript
- App/runtime stack: Next.js 16 + React 19 + Remotion 4
- Styling: Tailwind CSS 4

## Monorepo Map
- `package.json`: root scripts for install/build/dev/render workflows
- `pnpm-workspace.yaml`: workspace packages include `packages/*` and `videos/*`, excluding `videos/_template`
- `turbo.json`: task graph for `dev`, `build`, `lint`, `remotion`, `render`, and `deploy`
- `packages/shared`: reusable animation components, hooks, types, and timing utilities
- `packages/assets`: shared brand colors, fonts, image notes, and sound notes
- `videos/_template`: source template used by `pnpm create-video`
- `videos/cuabench`: reference implementation and the safest place to study conventions before editing other videos
- `scripts/create-video.ts`: scaffolds a new video package from `videos/_template`
- `docs/`: onboarding, workflow, and shared component documentation

## Canonical Commands
- Install dependencies: `pnpm install`
- Build all workspaces: `pnpm build`
- Lint all workspaces: `pnpm lint`
- Open Remotion Studio across workspaces: `pnpm remotion`
- Render workspace videos: `pnpm render`
- Create a new video package: `pnpm create-video`
- Open the example video in Studio: `pnpm --filter @launchpad/cuabench remotion`
- Run the example Next.js preview: `pnpm --filter @launchpad/cuabench dev`
- Render the example video: `pnpm --filter @launchpad/cuabench render`
- Verified render smoke test: `pnpm --filter @launchpad/cuabench exec remotion render CuaBenchFull --frames=0-5`

## Codex Workflow
1. Read `README.md` and `docs/CODEX_WORKFLOW.md` before editing.
2. Inspect an existing video, usually `videos/cuabench`, before introducing a new scene or composition.
3. Reuse `@launchpad/shared` animations and `@launchpad/assets` tokens before inventing new primitives.
4. When creating a new video package, prefer `pnpm create-video` over manual folder creation so the template stays authoritative.
5. When adding a scene:
   - export an explicit duration constant
   - keep timing frame-based at 30fps unless the package already differs
   - register the scene in the package `Root.tsx`
   - update the full composition if the scene should appear in the final video
6. Validate visually in Remotion Studio before claiming a scene is done.
7. Run the narrowest relevant command first, then broader checks only after the local change behaves correctly.

## Editing Rules
- Do not hand-edit generated video packages in ways that should belong in `videos/_template` unless the change is intentionally template-wide.
- Do not rename workspace package names casually; root docs and commands assume `@launchpad/<name>`.
- Preserve the contract in `scripts/create-video.ts`:
  - kebab-case directory names
  - PascalCase composition identifiers
  - 30fps default
- Prefer updating shared components in `packages/shared` only when at least one real video needs the abstraction now.
- Keep assets package changes backward-compatible for existing videos.
- Follow established scene structure in `videos/cuabench` before introducing a new pattern.

## Verification Before Closeout
- If a scene changed: verify it in Remotion Studio for the affected workspace.
- If a composition changed: verify registration and render command still point to the expected composition id.
- If the template or scaffolding changed: inspect `scripts/create-video.ts` and `videos/_template` together.
- If docs changed: confirm `README.md` and `docs/README.md` point to the current Codex-first workflow.
- Before finishing substantial changes, run the narrowest relevant build or render command available.

## Notes for Future Sessions
- This repository was originally documented for Claude Code; Codex is now the primary workflow target.
- Keep Claude references only as compatibility or legacy notes, not as the main onboarding path.