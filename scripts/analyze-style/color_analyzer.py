"""Extract and analyze dominant color palettes from keyframe images."""

import colorsys
import sys
from pathlib import Path

import colorgram


def extract_palette(image_path: str, num_colors: int = 5) -> list[dict]:
    """Extract the dominant color palette from an image.

    Args:
        image_path: Path to the image file.
        num_colors: Number of dominant colors to extract.

    Returns:
        List of dicts sorted by proportion descending, each containing:
            rgb: (r, g, b) tuple
            hex: hex color string
            proportion: float between 0 and 1
    """
    path = Path(image_path)
    if not path.exists():
        raise FileNotFoundError(f"Image not found: {image_path}")

    try:
        colors = colorgram.extract(str(path), num_colors)
    except Exception as exc:
        raise ValueError(f"Could not process image: {image_path}") from exc

    total = sum(c.proportion for c in colors)
    palette: list[dict] = []
    for c in colors:
        r, g, b = c.rgb.r, c.rgb.g, c.rgb.b
        palette.append(
            {
                "rgb": (r, g, b),
                "hex": f"#{r:02x}{g:02x}{b:02x}",
                "proportion": c.proportion / total if total > 0 else 0.0,
            }
        )

    palette.sort(key=lambda x: x["proportion"], reverse=True)
    return palette


def analyze_palette(colors: list[dict]) -> dict:
    """Analyze a color palette produced by extract_palette.

    Args:
        colors: List of color dicts from extract_palette.

    Returns:
        Dict with:
            dominant_color: hex string of the highest-proportion color
            avg_brightness: weighted average brightness (0-255)
            avg_saturation: weighted average saturation (0-1)
            warmth: "warm", "cool", or "neutral"
            palette_hex: list of hex strings
    """
    if not colors:
        return {
            "dominant_color": None,
            "avg_brightness": 0.0,
            "avg_saturation": 0.0,
            "warmth": "neutral",
            "palette_hex": [],
        }

    dominant_color = colors[0]["hex"]

    total_brightness = 0.0
    total_saturation = 0.0
    total_weight = 0.0
    weighted_red = 0.0
    weighted_blue = 0.0

    for c in colors:
        r, g, b = c["rgb"]
        w = c["proportion"]
        total_weight += w

        # Brightness: simple average of RGB channels
        brightness = (r + g + b) / 3.0
        total_brightness += brightness * w

        # Saturation via colorsys (HSV)
        _, s, _ = colorsys.rgb_to_hsv(r / 255.0, g / 255.0, b / 255.0)
        total_saturation += s * w

        weighted_red += r * w
        weighted_blue += b * w

    avg_brightness = total_brightness / total_weight if total_weight > 0 else 0.0
    avg_saturation = total_saturation / total_weight if total_weight > 0 else 0.0

    # Warmth: compare weighted red vs blue channels
    if total_weight > 0:
        avg_red = weighted_red / total_weight
        avg_blue = weighted_blue / total_weight
        diff = avg_red - avg_blue
        if diff > 10:
            warmth = "warm"
        elif diff < -10:
            warmth = "cool"
        else:
            warmth = "neutral"
    else:
        warmth = "neutral"

    return {
        "dominant_color": dominant_color,
        "avg_brightness": round(avg_brightness, 2),
        "avg_saturation": round(avg_saturation, 4),
        "warmth": warmth,
        "palette_hex": [c["hex"] for c in colors],
    }


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print(f"Usage: {sys.argv[0]} <image_path> [num_colors]")
        sys.exit(1)

    img_path = sys.argv[1]
    n_colors = int(sys.argv[2]) if len(sys.argv) > 2 else 5

    try:
        palette = extract_palette(img_path, n_colors)
    except (FileNotFoundError, ValueError) as err:
        print(f"Error: {err}")
        sys.exit(1)

    print("Extracted palette:")
    for i, color in enumerate(palette, 1):
        print(
            f"  {i}. {color['hex']}  "
            f"RGB{color['rgb']}  "
            f"{color['proportion']:.1%}"
        )

    analysis = analyze_palette(palette)
    print("\nAnalysis:")
    print(f"  Dominant color : {analysis['dominant_color']}")
    print(f"  Avg brightness : {analysis['avg_brightness']}")
    print(f"  Avg saturation : {analysis['avg_saturation']}")
    print(f"  Warmth         : {analysis['warmth']}")
    print(f"  Palette        : {', '.join(analysis['palette_hex'])}")
