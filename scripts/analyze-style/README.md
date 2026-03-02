# Video Style Analyzer

Extracts visual style from launch videos — color palettes, motion intensity, audio pacing, scene structure — and optionally uses Gemini Vision to synthesize a detailed style guide that a motion designer could use to recreate the look and feel.

## Setup

```bash
cd scripts/analyze-style
pip install -r requirements.txt
```

For Gemini Vision synthesis, set your API key:

```bash
export GEMINI_API_KEY="your-key-here"
```

## Usage

### Basic analysis (metrics only)

```bash
python3 analyze.py /path/to/video.mp4 --output-dir ./output --output-json ./output/results.json
```

This runs the full metrics pipeline:
- **Scene detection** — PySceneDetect identifies scene boundaries and extracts keyframes (start/mid/end per scene)
- **Color analysis** — dominant colors, brightness, saturation, warmth per scene
- **Audio analysis** — tempo (BPM), beat count, energy curve, spectral features
- **Motion analysis** — frame-difference scoring per scene, editing pace classification

### Full analysis with style synthesis

```bash
GEMINI_API_KEY="your-key" python3 analyze.py /path/to/video.mp4 \
  --output-dir ./output \
  --output-json ./output/results.json \
  --synthesize
```

The `--synthesize` flag sends extracted keyframes to Gemini Vision and produces:
- **Per-scene descriptions** — layout composition, typography treatment, animation states, iconography style
- **Transition descriptions** — how scenes connect (hard cuts, dissolves, shared visual anchors)
- **Style guide** — a comprehensive breakdown covering visual identity, typography, motion language, layout, narrative structure, iconography, audio-visual sync, and overall feel

### Flags

| Flag | Description |
|------|-------------|
| `--output-dir DIR` | Where to save extracted keyframes (default: temp directory) |
| `--output-json PATH` | Write JSON results to file (default: prints to stdout) |
| `--skip-audio` | Skip librosa audio analysis |
| `--synthesize` | Run Gemini Vision synthesis (requires `GEMINI_API_KEY`) |

### Run individual modules

Each module can also be run standalone for debugging:

```bash
python3 scene_detector.py /path/to/video.mp4    # Scene detection + keyframes
python3 color_analyzer.py /path/to/image.jpg     # Color palette from an image
python3 audio_analyzer.py /path/to/video.mp4     # Audio features
python3 motion_analyzer.py /path/to/video.mp4    # Motion scores
python3 synthesizer.py /path/to/results.json     # Run synthesis on existing results
```

## Output format

The JSON output follows this structure:

```jsonc
{
  "video_path": "...",
  "video_info": { "fps", "total_frames", "duration", "resolution" },
  "scenes": [
    {
      "scene_number": 1,
      "start_time": 0.0,
      "end_time": 10.5,
      "duration": 10.5,
      "keyframe_path": "output/scene_0001_mid.jpg",
      "keyframe_paths": ["..._start.jpg", "..._mid.jpg", "..._end.jpg"],
      "colors": { "dominant_color", "avg_brightness", "avg_saturation", "warmth", "palette_hex" },
      "motion_score": 2.03
    }
  ],
  "audio": { "tempo_bpm", "beat_count", "duration", "avg_energy", "energy_description", "pacing_description" },
  "motion": { "avg_motion_score", "motion_variance", "motion_description", "editing_pace" },
  "style_summary": { "color_mood", "avg_brightness", "pacing", "motion_level", "scene_count", "avg_scene_duration" },
  // Only present with --synthesize:
  "synthesis": {
    "scene_descriptions": ["..."],
    "transition_descriptions": ["..."],
    "style_guide": "..."
  }
}
```

## Architecture

```
analyze.py          — CLI entry point, orchestrates all modules
scene_detector.py   — PySceneDetect keyframe extraction (start/mid/end per scene)
color_analyzer.py   — colorgram.py color palette extraction + warmth/brightness analysis
audio_analyzer.py   — librosa tempo, energy, spectral feature extraction
motion_analyzer.py  — OpenCV frame-difference motion scoring
synthesizer.py      — Gemini Vision scene captioning + style guide synthesis
```
