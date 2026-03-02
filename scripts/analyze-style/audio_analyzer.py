"""Audio feature extraction from video files using librosa and ffmpeg."""

import subprocess
import sys
import tempfile
from pathlib import Path

import librosa
import numpy as np


def analyze_audio(video_path: str) -> dict:
    """Extract audio features from a video file.

    Args:
        video_path: Path to the input video file.

    Returns:
        Dictionary containing extracted audio features.

    Raises:
        FileNotFoundError: If the video file or ffmpeg is not found.
        RuntimeError: If audio extraction or analysis fails.
    """
    video = Path(video_path)
    if not video.is_file():
        raise FileNotFoundError(f"Video file not found: {video_path}")

    # Extract audio from video to a temporary wav file
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=True) as tmp:
        tmp_path = tmp.name

    try:
        _extract_audio(video_path, tmp_path)
        features = _compute_features(tmp_path)
    finally:
        # Clean up temp file
        Path(tmp_path).unlink(missing_ok=True)

    return features


def _extract_audio(video_path: str, output_path: str) -> None:
    """Use ffmpeg to extract audio from a video file as mono 22050 Hz wav."""
    cmd = [
        "ffmpeg",
        "-i", video_path,
        "-vn",              # no video
        "-acodec", "pcm_s16le",
        "-ar", "22050",     # sample rate that librosa expects by default
        "-ac", "1",         # mono
        "-y",               # overwrite
        output_path,
    ]
    try:
        result = subprocess.run(
            cmd,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            timeout=120,
        )
    except FileNotFoundError:
        raise FileNotFoundError(
            "ffmpeg not found. Please install ffmpeg and ensure it is on your PATH."
        )

    if result.returncode != 0:
        stderr = result.stderr.decode(errors="replace")
        if "does not contain any stream" in stderr or "no audio" in stderr.lower():
            raise RuntimeError(f"Video has no audio track: {video_path}")
        raise RuntimeError(f"ffmpeg failed (exit {result.returncode}): {stderr[:500]}")


def _compute_features(wav_path: str) -> dict:
    """Compute audio features from a wav file using librosa."""
    y, sr = librosa.load(wav_path, sr=22050, mono=True)

    if len(y) == 0:
        raise RuntimeError("Extracted audio is empty.")

    duration_seconds: float = float(librosa.get_duration(y=y, sr=sr))

    # Tempo and beats
    tempo, beat_frames = librosa.beat.beat_track(y=y, sr=sr)
    tempo_bpm: float = float(np.atleast_1d(tempo)[0])
    beat_count: int = int(len(beat_frames))

    # RMS energy (per frame)
    rms = librosa.feature.rms(y=y)[0]
    avg_energy: float = float(np.mean(rms))

    # Energy curve sampled at ~1-second intervals
    frames_per_second = sr / 512  # default hop_length for rms is 512
    step = max(1, int(round(frames_per_second)))
    energy_curve: list[float] = [float(v) for v in rms[::step]]

    # Spectral centroid
    centroid = librosa.feature.spectral_centroid(y=y, sr=sr)[0]
    spectral_centroid_mean: float = float(np.mean(centroid))

    # Descriptive labels
    if avg_energy > 0.05:
        energy_description = "high"
    elif avg_energy > 0.01:
        energy_description = "medium"
    else:
        energy_description = "low"

    if tempo_bpm > 140:
        pacing_description = "fast"
    elif tempo_bpm >= 90:
        pacing_description = "moderate"
    else:
        pacing_description = "slow"

    return {
        "tempo_bpm": tempo_bpm,
        "beat_count": beat_count,
        "duration_seconds": duration_seconds,
        "avg_energy": avg_energy,
        "energy_curve": energy_curve,
        "spectral_centroid_mean": spectral_centroid_mean,
        "energy_description": energy_description,
        "pacing_description": pacing_description,
    }


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print(f"Usage: python {sys.argv[0]} <video_path>")
        sys.exit(1)

    try:
        result = analyze_audio(sys.argv[1])
    except (FileNotFoundError, RuntimeError) as exc:
        print(f"Error: {exc}", file=sys.stderr)
        sys.exit(1)

    for key, value in result.items():
        if isinstance(value, list):
            print(f"  {key}: [{len(value)} samples]")
        elif isinstance(value, float):
            print(f"  {key}: {value:.4f}")
        else:
            print(f"  {key}: {value}")
