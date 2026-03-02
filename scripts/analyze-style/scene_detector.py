# Scene detection and keyframe extraction using PySceneDetect.

from __future__ import annotations

import os
import sys

import cv2
from scenedetect import open_video, SceneManager
from scenedetect.detectors import AdaptiveDetector


def detect_scenes(video_path: str, output_dir: str) -> list[dict]:
    if not os.path.isfile(video_path):
        raise FileNotFoundError(f"Video not found: {video_path}")

    os.makedirs(output_dir, exist_ok=True)

    video = open_video(video_path)
    scene_manager = SceneManager()
    scene_manager.add_detector(AdaptiveDetector())
    scene_manager.detect_scenes(video)

    scene_list = scene_manager.get_scene_list()

    # If no scenes detected (e.g. very short video), treat the entire video as one scene.
    if not scene_list:
        video.reset()
        total_frames = video.duration.get_frames()
        fps = video.frame_rate
        start_time = 0.0
        end_time = total_frames / fps
        scene_list = [
            (video.base_timecode, video.base_timecode + video.duration),
        ]

    cap = cv2.VideoCapture(video_path)
    if not cap.isOpened():
        raise RuntimeError(f"Failed to open video with OpenCV: {video_path}")

    fps = cap.get(cv2.CAP_PROP_FPS)
    results: list[dict] = []

    for idx, (start, end) in enumerate(scene_list, start=1):
        start_sec = start.get_seconds()
        end_sec = end.get_seconds()
        duration = end_sec - start_sec

        # For very short scenes (< 0.5s), extract a single midpoint frame.
        # Otherwise extract 3 keyframes: start (10%), middle (50%), end (90%).
        if duration < 0.5:
            sample_points = [("mid", 0.5)]
        else:
            sample_points = [("start", 0.1), ("mid", 0.5), ("end", 0.9)]

        keyframe_paths: list[str] = []
        mid_keyframe_path = ""

        for label, pct in sample_points:
            sec = start_sec + duration * pct
            frame_num = int(sec * fps)

            cap.set(cv2.CAP_PROP_POS_FRAMES, frame_num)
            ret, frame = cap.read()

            keyframe_filename = f"scene_{idx:04d}_{label}.jpg"
            keyframe_path = os.path.join(output_dir, keyframe_filename)

            if ret:
                cv2.imwrite(keyframe_path, frame)
                keyframe_paths.append(keyframe_path)
            else:
                keyframe_paths.append("")

            if label == "mid":
                mid_keyframe_path = keyframe_path if ret else ""

        results.append(
            {
                "scene_number": idx,
                "start_time": round(start_sec, 3),
                "end_time": round(end_sec, 3),
                "duration": round(duration, 3),
                "keyframe_paths": keyframe_paths,
                "keyframe_path": mid_keyframe_path,
            }
        )

    cap.release()
    return results


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print(f"Usage: {sys.argv[0]} <video_path> [output_dir]")
        sys.exit(1)

    video_file = sys.argv[1]
    out_dir = sys.argv[2] if len(sys.argv) > 2 else "keyframes"

    try:
        scenes = detect_scenes(video_file, out_dir)
    except (FileNotFoundError, RuntimeError) as exc:
        print(f"Error: {exc}", file=sys.stderr)
        sys.exit(1)

    print(f"Detected {len(scenes)} scene(s):\n")
    for scene in scenes:
        paths = ", ".join(scene["keyframe_paths"])
        print(
            f"  Scene {scene['scene_number']:>3d}  "
            f"{scene['start_time']:>8.3f}s - {scene['end_time']:>8.3f}s  "
            f"(duration: {scene['duration']:.3f}s)  "
            f"keyframes: [{paths}]"
        )
