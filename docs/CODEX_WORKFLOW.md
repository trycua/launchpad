# Codex Workflow

This guide explains how to use Codex effectively with Launchpad for AI-assisted video creation.

## Setup

Codex does not need external Claude-specific skills for this repository. The repo itself should provide the working context:

- `AGENTS.md` defines the project contract, stack, commands, and editing rules
- `README.md` provides onboarding and the high-level workflow
- `videos/cuabench/` is the canonical example to study before making structural changes
- `packages/shared` and `packages/assets` define the reusable primitives Codex should prefer

Install dependencies first:

```bash
pnpm install
```

## Recommended Codex Loop

1. Explore the target workspace or example video.
2. Read the scene and composition files that already exist.
3. Implement the smallest useful change.
4. Open Remotion Studio for the affected workspace.
5. Render or build once the scene behaves correctly.

For new videos, prefer:

```bash
pnpm create-video
```

For the example package:

```bash
pnpm --filter @launchpad/cuabench remotion
pnpm --filter @launchpad/cuabench render
pnpm --filter @launchpad/cuabench exec remotion render CuaBenchFull --frames=0-5
```

## Prompting Codex

### New Scene

```text
Create a new scene called FeatureShowcase in the target video package.
Use existing shared animations where possible, export a duration constant,
and register the composition in Root.tsx.
```

### Refactor Existing Scene

```text
Refactor the intro scene to feel faster and cleaner.
Keep the same composition id, preserve existing assets, and verify timing in frames.
```

### Add to Full Video

```text
Add the new FeatureShowcase scene after the intro in FullVideo.tsx,
keeping transitions smooth and the total timing coherent at 30fps.
```

### Use Shared Packages

```text
Update this scene to use primitives from @launchpad/shared and tokens from
@launchpad/assets instead of introducing one-off animation helpers.
```

## What Codex Should Inspect First

- `videos/cuabench/src/remotion/scenes/` for scene patterns
- `videos/cuabench/src/remotion/Root.tsx` for composition registration
- `videos/cuabench/src/remotion/scenes/FullVideo.tsx` for sequencing
- `packages/shared/src/components/animations/` for reusable animations
- `scripts/create-video.ts` and `videos/_template/` when the task affects scaffolding

## Working Rules

- Keep timing frame-based and explicit.
- Export duration constants from scenes.
- Reuse shared packages before adding local abstractions.
- Use `pnpm create-video` instead of manual scaffolding for new packages.
- Treat `videos/_template` and `scripts/create-video.ts` as a pair when changing generation behavior.
- Avoid broad shared-package refactors unless the active video work clearly needs them.

## Validation

After making changes, Codex should validate the narrowest relevant path:

- Scene work: open Remotion Studio for the affected package
- Composition work: verify `Root.tsx` and render the composition
- Scaffolding work: inspect template files and the create-video script together
- Cross-workspace changes: run `pnpm build`

## Claude Legacy Note

If you still use Claude Code, keep any Claude-specific notes as compatibility documentation only. Codex is the primary workflow this repo should optimize for.