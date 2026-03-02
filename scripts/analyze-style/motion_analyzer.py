"""Analyze motion intensity and editing pace in a video using frame differencing."""

from __future__ import annotations

import sys
from pathlib import Path

import cv2
import numpy as np


def get_video_info(video_path: str) -> dict:
    """Return basic metadata for a video file.

    Args:
        video_path: Path to the video file.

    Returns:
        Dict with fps, total_frames, duration, and resolution.
    """
    path = Path(video_path)
    if not path.exists():
        raise FileNotFoundError(f"Video not found: {video_path}")

    cap = cv2.VideoCapture(str(path))
    if not cap.isOpened():
        raise RuntimeError(f"Failed to open video: {video_path}")

    fps = cap.get(cv2.CAP_PROP_FPS)
    total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    cap.release()

    duration = total_frames / fps if fps > 0 else 0.0

    return {
        "fps": fps,
        "total_frames": total_frames,
        "duration": round(duration, 3),
        "resolution": {"width": width, "height": height},
    }


def _motion_description(avg_score: float) -> str:
    """Map an average motion score (0-255) to a human-readable label."""
    if avg_score < 2:
        return "static"
    if avg_score < 8:
        return "gentle"
    if avg_score < 20:
        return "moderate"
    if avg_score < 40:
        return "dynamic"
    return "frenetic"


def _editing_pace(scene_boundaries: list[tuple[float, float]]) -> str:
    """Classify editing pace based on average scene duration."""
    if not scene_boundaries:
        return "unknown"
    durations = [end - start for start, end in scene_boundaries]
    avg_duration = sum(durations) / len(durations)
    if avg_duration > 5.0:
        return "slow"
    if avg_duration >= 2.0:
        return "moderate"
    return "fast"


def analyze_motion(
    video_path: str,
    scene_boundaries: list[tuple[float, float]] | None = None,
    sample_every: int = 5,
) -> dict:
    """Analyze motion intensity across a video by sampling frame differences.

    Args:
        video_path: Path to the video file.
        scene_boundaries: Optional list of (start_sec, end_sec) tuples
            defining scene boundaries. When provided, per-scene motion
            scores and editing pace are included in the result.
        sample_every: Process every Nth frame for performance (default 5).

    Returns:
        Dict with avg_motion_score, motion_variance, scene_motion_scores,
        total_frames, fps, resolution, motion_description, and
        editing_pace (when scene_boundaries is provided).
    """
    path = Path(video_path)
    if not path.exists():
        raise FileNotFoundError(f"Video not found: {video_path}")

    cap = cv2.VideoCapture(str(path))
    if not cap.isOpened():
        raise RuntimeError(f"Failed to open video: {video_path}")

    fps = cap.get(cv2.CAP_PROP_FPS)
    total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))

    # -- Collect per-frame motion scores ------------------------------------
    motion_scores: list[float] = []
    prev_gray = None
    frame_idx = 0

    while True:
        ret, frame = cap.read()
        if not ret:
            break

        if frame_idx % sample_every == 0:
            gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
            if prev_gray is not None:
                diff = cv2.absdiff(prev_gray, gray)
                motion_scores.append(float(np.mean(diff)))
            prev_gray = gray

        frame_idx += 1

    cap.release()

    avg_motion = float(np.mean(motion_scores)) if motion_scores else 0.0
    motion_var = float(np.var(motion_scores)) if motion_scores else 0.0

    # -- Per-scene motion scores --------------------------------------------
    scene_motion_scores: list[float] | None = None
    editing_pace: str | None = None

    if scene_boundaries is not None:
        scene_motion_scores = []
        for start_sec, end_sec in scene_boundaries:
            start_frame = int(start_sec * fps)
            end_frame = int(end_sec * fps)

            # Map sampled indices back: sampled index i corresponds to
            # original frame i * sample_every.
            scene_vals = [
                score
                for i, score in enumerate(motion_scores)
                # The diff at index i is between sampled frame i and i+1,
                # so the source frame is (i + 1) * sample_every.
                if start_frame <= (i + 1) * sample_every < end_frame
            ]
            scene_avg = float(np.mean(scene_vals)) if scene_vals else 0.0
            scene_motion_scores.append(round(scene_avg, 4))

        editing_pace = _editing_pace(scene_boundaries)

    result: dict = {
        "avg_motion_score": round(avg_motion, 4),
        "motion_variance": round(motion_var, 4),
        "scene_motion_scores": scene_motion_scores,
        "total_frames": total_frames,
        "fps": fps,
        "resolution": {"width": width, "height": height},
        "motion_description": _motion_description(avg_motion),
    }

    if editing_pace is not None:
        result["editing_pace"] = editing_pace

    return result


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print(f"Usage: {sys.argv[0]} <video_path>")
        sys.exit(1)

    video_file = sys.argv[1]

    try:
        info = get_video_info(video_file)
    except (FileNotFoundError, RuntimeError) as exc:
        print(f"Error: {exc}", file=sys.stderr)
        sys.exit(1)

    print("Video info:")
    print(f"  FPS          : {info['fps']}")
    print(f"  Total frames : {info['total_frames']}")
    print(f"  Duration     : {info['duration']}s")
    print(f"  Resolution   : {info['resolution']['width']}x{info['resolution']['height']}")

    try:
        result = analyze_motion(video_file)
    except (FileNotFoundError, RuntimeError) as exc:
        print(f"Error: {exc}", file=sys.stderr)
        sys.exit(1)

    print("\nMotion analysis:")
    print(f"  Avg motion score : {result['avg_motion_score']}")
    print(f"  Motion variance  : {result['motion_variance']}")
    print(f"  Description      : {result['motion_description']}")
    print(f"  Total frames     : {result['total_frames']}")
