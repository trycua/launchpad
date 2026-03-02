"""Gemini Vision-powered style synthesis from video analysis data.

Uses the Gemini 2.0 Flash model to generate rich natural-language
descriptions of individual scenes, transitions between scenes, and an
overall style guide that a motion designer could use to recreate the
video's look and feel.
"""

from __future__ import annotations

import json
import os
import sys
import time
from pathlib import Path
from typing import Any

import google.generativeai as genai

# ── Constants ────────────────────────────────────────────────────────────────

_MODEL_NAME = "gemini-2.5-flash"
_MAX_RETRIES = 2  # initial attempt + 1 retry
_RETRY_DELAY_S = 2

_SCENE_SYSTEM_PROMPT = (
    "You are a motion design analyst. Describe this video scene's visual style "
    "in detail.\n"
    "Focus on: layout composition, typography style and treatment, color palette "
    "and mood, animation states visible (blur, fade, scale, position), "
    "iconography/illustration style, spatial relationships between elements, and "
    "the overall design language.\n"
    "Be specific about what you see — name fonts if recognizable, describe exact "
    "positions, note any parallax or depth effects. Keep it to 3-5 sentences."
)

_TRANSITION_SYSTEM_PROMPT = (
    "You are a motion design analyst. You are given two keyframes: the last "
    "frame of one scene and the first frame of the next scene.\n"
    "Describe the transition style between them. Is it a hard cut, a cross "
    "dissolve, a fade to/from black, a morphing animation, a wipe, a zoom, "
    "or something else? Note any shared visual elements that carry across the "
    "cut, color shifts, and how the viewer's eye is guided between the two "
    "compositions.\n"
    "Keep it to 2-3 sentences."
)

_SYNTHESIS_PROMPT_TEMPLATE = """\
You are a creative director analyzing a launch video's style to create a reusable style guide.

Based on the following video analysis data, scene descriptions, and transition descriptions,
write a comprehensive style synthesis that could be used to recreate a video in this exact style.

Cover these dimensions:
1. VISUAL IDENTITY: Color palette, brightness, contrast approach
2. TYPOGRAPHY: Font choices, text animation style (reveals, fades, blurs), hierarchy
3. MOTION LANGUAGE: How elements enter/exit, easing style, speed, fluidity
4. LAYOUT & COMPOSITION: Spatial patterns, use of whitespace, element placement
5. NARRATIVE STRUCTURE: How the video flows between sections, pacing rhythm
6. ICONOGRAPHY & ILLUSTRATION: Style of visual elements, how they relate to content
7. AUDIO-VISUAL SYNC: How motion relates to the soundtrack tempo/energy
8. OVERALL FEEL: 2-3 adjectives that capture the video's personality

Be extremely specific and actionable — this should be detailed enough that a motion designer
could recreate the style without seeing the original video.

--- VIDEO ANALYSIS DATA ---
{analysis_json}

--- SCENE DESCRIPTIONS ---
{scene_descriptions}

--- TRANSITION DESCRIPTIONS ---
{transition_descriptions}
"""


# ── Helpers ──────────────────────────────────────────────────────────────────

def _log(msg: str) -> None:
    """Print a progress message to stderr so stdout stays clean."""
    print(msg, file=sys.stderr)


def _get_api_key() -> str:
    """Return the Gemini API key from the environment.

    Checks ``GEMINI_API_KEY`` first, then falls back to ``GOOGLE_API_KEY``.
    Raises :class:`RuntimeError` if neither is set.
    """
    key = os.environ.get("GEMINI_API_KEY") or os.environ.get("GOOGLE_API_KEY")
    if not key:
        raise RuntimeError(
            "Gemini API key not found. Set the GEMINI_API_KEY or GOOGLE_API_KEY "
            "environment variable before running this module."
        )
    return key


def _configure_client() -> genai.GenerativeModel:
    """Configure the genai SDK and return a model instance."""
    genai.configure(api_key=_get_api_key())
    return genai.GenerativeModel(_MODEL_NAME)


def _upload_image(path: str) -> Any:
    """Upload a local image file to Gemini and return the File handle."""
    return genai.upload_file(path)


def _call_with_retry(generate_fn, *args, **kwargs) -> str:
    """Call *generate_fn* with retry logic for transient API failures.

    Retries once after a 2-second delay.  Returns the response text on
    success, or an error note string on final failure.
    """
    last_exc: Exception | None = None
    for attempt in range(_MAX_RETRIES):
        try:
            response = generate_fn(*args, **kwargs)
            return response.text
        except Exception as exc:
            last_exc = exc
            if attempt < _MAX_RETRIES - 1:
                _log(f"  API call failed ({exc}), retrying in {_RETRY_DELAY_S}s...")
                time.sleep(_RETRY_DELAY_S)
    return f"[ERROR: API call failed after {_MAX_RETRIES} attempts — {last_exc}]"


# ── Public API ───────────────────────────────────────────────────────────────

def describe_scene(keyframe_paths: list[str], scene_data: dict) -> str:
    """Describe a single scene's visual style using Gemini Vision.

    Args:
        keyframe_paths: 1-3 image file paths for this scene's keyframes.
        scene_data: Metadata dict for the scene (colors, motion_score, duration).

    Returns:
        A natural-language description of the scene's style.
    """
    model = _configure_client()

    # Upload images (skip missing / empty paths).
    uploaded_files: list[Any] = []
    for p in keyframe_paths[:3]:
        if p and os.path.isfile(p):
            uploaded_files.append(_upload_image(p))

    # Build the prompt parts: images first, then textual context.
    parts: list[Any] = list(uploaded_files)

    metadata_summary = (
        f"Scene metadata — duration: {scene_data.get('duration', 'N/A')}s, "
        f"motion score: {scene_data.get('motion_score', 'N/A')}, "
        f"colors: {json.dumps(scene_data.get('colors', {}), indent=2)}"
    )
    parts.append(f"{_SCENE_SYSTEM_PROMPT}\n\n{metadata_summary}")

    return _call_with_retry(model.generate_content, parts)


def describe_transitions(scene_keyframes: list[list[str]]) -> list[str]:
    """Describe the transition style between each pair of adjacent scenes.

    Args:
        scene_keyframes: A list of keyframe-path lists, one per scene.
            Each inner list contains the keyframe paths for that scene
            (typically start, mid, end).

    Returns:
        A list of transition descriptions.  The list has length
        ``len(scene_keyframes) - 1``.
    """
    if len(scene_keyframes) < 2:
        return []

    model = _configure_client()
    descriptions: list[str] = []

    for i in range(len(scene_keyframes) - 1):
        # End frame of scene i, start frame of scene i+1.
        end_frame = _last_valid_path(scene_keyframes[i])
        start_frame = _first_valid_path(scene_keyframes[i + 1])

        parts: list[Any] = []
        if end_frame:
            parts.append(_upload_image(end_frame))
        if start_frame:
            parts.append(_upload_image(start_frame))

        if not parts:
            descriptions.append("[No keyframes available for this transition]")
            continue

        parts.append(_TRANSITION_SYSTEM_PROMPT)
        desc = _call_with_retry(model.generate_content, parts)
        descriptions.append(desc)

    return descriptions


def synthesize_style(
    analysis_json: dict,
    scene_descriptions: list[str],
    transition_descriptions: list[str],
) -> str:
    """Produce an overall style guide from analysis data and descriptions.

    This is a text-only call (no images).

    Args:
        analysis_json: The full analysis JSON dict.
        scene_descriptions: Per-scene style descriptions.
        transition_descriptions: Per-transition descriptions.

    Returns:
        A comprehensive style guide string.
    """
    model = _configure_client()

    scenes_text = "\n\n".join(
        f"Scene {i + 1}: {desc}" for i, desc in enumerate(scene_descriptions)
    )
    transitions_text = "\n\n".join(
        f"Transition {i + 1} -> {i + 2}: {desc}"
        for i, desc in enumerate(transition_descriptions)
    )

    prompt = _SYNTHESIS_PROMPT_TEMPLATE.format(
        analysis_json=json.dumps(analysis_json, indent=2, default=str),
        scene_descriptions=scenes_text,
        transition_descriptions=transitions_text or "(no transitions detected)",
    )

    return _call_with_retry(model.generate_content, prompt)


def run_synthesis(analysis_json: dict) -> dict:
    """Orchestrate the full synthesis pipeline.

    Args:
        analysis_json: The complete analysis JSON (as produced by
            ``analyze.py``).  Must contain a ``scenes`` key whose entries
            have ``keyframe_paths``.

    Returns:
        A dict with keys ``scene_descriptions``, ``transition_descriptions``,
        and ``style_guide``.
    """
    scenes = analysis_json.get("scenes", [])
    total = len(scenes)

    # ── Scene descriptions ───────────────────────────────────────────────
    _log(f"Describing {total} scene(s) with Gemini Vision...")
    scene_descriptions: list[str] = []
    for i, scene in enumerate(scenes):
        _log(f"  Scene {i + 1}/{total}...")
        keyframe_paths = scene.get("keyframe_paths", [])
        # Fall back to the single mid-frame if keyframe_paths is absent.
        if not keyframe_paths:
            kf = scene.get("keyframe_path", "")
            keyframe_paths = [kf] if kf else []
        desc = describe_scene(keyframe_paths, scene)
        scene_descriptions.append(desc)

    # ── Transition descriptions ──────────────────────────────────────────
    _log("Describing transitions between scenes...")
    all_keyframe_lists: list[list[str]] = []
    for scene in scenes:
        kfp = scene.get("keyframe_paths", [])
        if not kfp:
            kf = scene.get("keyframe_path", "")
            kfp = [kf] if kf else []
        all_keyframe_lists.append(kfp)

    transition_descriptions = describe_transitions(all_keyframe_lists)
    _log(f"  Described {len(transition_descriptions)} transition(s).")

    # ── Style synthesis ──────────────────────────────────────────────────
    _log("Synthesizing overall style guide...")
    style_guide = synthesize_style(
        analysis_json, scene_descriptions, transition_descriptions
    )
    _log("Synthesis complete.")

    return {
        "scene_descriptions": scene_descriptions,
        "transition_descriptions": transition_descriptions,
        "style_guide": style_guide,
    }


# ── Internal helpers ─────────────────────────────────────────────────────────

def _last_valid_path(paths: list[str]) -> str | None:
    """Return the last non-empty path that exists on disk, or None."""
    for p in reversed(paths):
        if p and os.path.isfile(p):
            return p
    return None


def _first_valid_path(paths: list[str]) -> str | None:
    """Return the first non-empty path that exists on disk, or None."""
    for p in paths:
        if p and os.path.isfile(p):
            return p
    return None


# ── CLI entry point ──────────────────────────────────────────────────────────

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print(f"Usage: {sys.argv[0]} <results.json>", file=sys.stderr)
        sys.exit(1)

    results_path = sys.argv[1]

    if not os.path.isfile(results_path):
        print(f"Error: file not found: {results_path}", file=sys.stderr)
        sys.exit(1)

    with open(results_path, "r", encoding="utf-8") as f:
        analysis = json.load(f)

    try:
        output = run_synthesis(analysis)
    except RuntimeError as exc:
        print(f"Error: {exc}", file=sys.stderr)
        sys.exit(1)

    print(output["style_guide"])
