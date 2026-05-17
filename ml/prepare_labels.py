"""
STEP 1–2: Build weak supervision labels from segmentation + color stats.

The CO2Wounds-V2 dataset provides wound polygons, not clinical stage labels.
We assign each image to one of four buckets using a transparent risk score:
  redness in the wound, relative wound area, and saturation.

This is a common hackathon/research pattern: train a CNN to mimic engineered
rules, then refine with real clinician labels when available.

Run from repo root:
  python ml/prepare_labels.py
"""
from __future__ import annotations

import json
import sys
from collections import defaultdict
from pathlib import Path

import cv2
import numpy as np
import pandas as pd
from tqdm import tqdm

# Allow running as script: python ml/prepare_labels.py
ML_DIR = Path(__file__).resolve().parent
if str(ML_DIR.parent) not in sys.path:
    sys.path.insert(0, str(ML_DIR.parent))

from ml.config import (  # noqa: E402
    ANNOTATIONS_JSON,
    ARTIFACTS_DIR,
    IMGS_DIR,
    LABELS_CSV,
    CLASS_NAMES,
)


def polygon_to_mask(segmentation: list, height: int, width: int) -> np.ndarray:
    """Rasterize COCO polygon segmentation to a binary uint8 mask."""
    mask = np.zeros((height, width), dtype=np.uint8)
    for poly in segmentation:
        pts = np.array(poly, dtype=np.float32).reshape(-1, 2)
        pts = np.round(pts).astype(np.int32)
        cv2.fillPoly(mask, [pts], 1)
    return mask


def redness_index(bgr: np.ndarray, m: np.ndarray) -> float:
    """Higher values suggest more erythema in the wound ROI."""
    b, g, r = cv2.split(bgr.astype(np.float32))
    inside = m > 0
    if not np.any(inside):
        return 0.0
    num = np.mean(r[inside])
    den = np.mean(g[inside]) + np.mean(b[inside]) + 1e-6
    return float(num / den)


def mean_saturation(bgr: np.ndarray, m: np.ndarray) -> float:
    hsv = cv2.cvtColor(bgr, cv2.COLOR_BGR2HSV)
    s = hsv[:, :, 1].astype(np.float32)
    inside = m > 0
    if not np.any(inside):
        return 0.0
    return float(np.mean(s[inside]))


def main() -> None:
    if not ANNOTATIONS_JSON.is_file():
        raise FileNotFoundError(f"Missing annotations: {ANNOTATIONS_JSON}")

    ARTIFACTS_DIR.mkdir(parents=True, exist_ok=True)

    with open(ANNOTATIONS_JSON, "r", encoding="utf-8") as f:
        coco = json.load(f)

    id_to_file = {img["id"]: img["file_name"] for img in coco["images"]}
    id_to_size = {img["id"]: (img["height"], img["width"]) for img in coco["images"]}

    # Merge all polygons belonging to the same image
    seg_by_image: dict[int, list] = defaultdict(list)
    for ann in coco["annotations"]:
        seg_by_image[ann["image_id"]].append(ann["segmentation"])

    rows = []
    for image_id, segs in tqdm(seg_by_image.items(), desc="Images"):
        fname = id_to_file.get(image_id)
        if not fname:
            continue
        img_path = IMGS_DIR / fname
        if not img_path.is_file():
            continue

        h, w = id_to_size[image_id]
        combined = np.zeros((h, w), dtype=np.uint8)
        for seg in segs:
            combined = np.maximum(combined, polygon_to_mask(seg, h, w))

        bgr = cv2.imread(str(img_path))
        if bgr is None:
            continue
        if bgr.shape[0] != h or bgr.shape[1] != w:
            bgr = cv2.resize(bgr, (w, h), interpolation=cv2.INTER_AREA)

        area_ratio = float(np.mean(combined > 0))
        ri = redness_index(bgr, combined)
        sat = mean_saturation(bgr, combined)
        rows.append(
            {
                "file_name": fname,
                "image_id": image_id,
                "area_ratio": area_ratio,
                "redness_index": ri,
                "saturation_mean": sat,
            }
        )

    df = pd.DataFrame(rows)
    if df.empty:
        raise RuntimeError("No labeled rows produced — check image paths.")

    # Z-score features, then combine into a single risk score (higher = worse)
    for col in ["redness_index", "area_ratio", "saturation_mean"]:
        mu, sigma = df[col].mean(), df[col].std() + 1e-8
        df[f"z_{col}"] = (df[col] - mu) / sigma

    df["risk_score"] = (
        0.45 * df["z_redness_index"]
        + 0.35 * df["z_area_ratio"]
        + 0.20 * df["z_saturation_mean"]
    )

    # Quartile on dense ranks so ties do not collapse bins
    ranks = df["risk_score"].rank(method="first")
    df["label_idx"] = pd.qcut(ranks, q=4, labels=False).astype(int).clip(0, 3)
    df["label_name"] = df["label_idx"].map(lambda i: CLASS_NAMES[int(i)])

    df.to_csv(LABELS_CSV, index=False)
    print(f"Wrote {len(df)} rows to {LABELS_CSV}")
    print(df["label_name"].value_counts())


if __name__ == "__main__":
    main()
