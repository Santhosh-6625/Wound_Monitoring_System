"""Classical computer-vision wound cues (demo / adjunct to deep model)."""
from __future__ import annotations

import cv2
import numpy as np


def analyze_wound_bgr(bgr: np.ndarray) -> dict:
    """
    Heuristic metrics from the full image (no segmentation at inference).
    Useful for explainability text and trend proxies (redness, relative exudate hue).
    """
    h, w = bgr.shape[:2]
    hsv = cv2.cvtColor(bgr, cv2.COLOR_BGR2HSV)
    lab = cv2.cvtColor(bgr, cv2.COLOR_BGR2LAB)

    # Red / inflamed hue ranges in HSV (two wraps around 0)
    lower1 = np.array([0, 35, 35])
    upper1 = np.array([15, 255, 255])
    lower2 = np.array([165, 35, 35])
    upper2 = np.array([180, 255, 255])
    m1 = cv2.inRange(hsv, lower1, upper1)
    m2 = cv2.inRange(hsv, lower2, upper2)
    red_mask = cv2.bitwise_or(m1, m2)
    redness_ratio = float(np.mean(red_mask > 0))

    # Swelling proxy: local contrast / Laplacian energy in red regions
    gray = cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY)
    lap = cv2.Laplacian(gray, cv2.CV_64F)
    roi = red_mask > 0
    swelling_proxy = float(np.mean(np.abs(lap[roi])) if np.any(roi) else 0.0)

    # Wound-like darker / devitalized regions
    l_channel = lab[:, :, 0]
    dark_mask = l_channel < (float(np.mean(l_channel)) - 15)
    dark_ratio = float(np.mean(dark_mask))

    # Color variance inside red mask (tissue heterogeneity)
    if np.any(roi):
        pixels = bgr[roi].astype(np.float32)
        color_std = float(np.mean(np.std(pixels, axis=0)))
    else:
        color_std = float(np.mean(np.std(bgr.astype(np.float32), axis=(0, 1))))

    return {
        "redness_ratio": round(redness_ratio, 4),
        "swelling_proxy": round(swelling_proxy, 4),
        "dark_tissue_ratio": round(dark_ratio, 4),
        "tissue_heterogeneity": round(color_std, 4),
        "image_width": w,
        "image_height": h,
    }


def estimate_wound_area_ratio(bgr: np.ndarray) -> float:
    """Very rough segmentation-free area estimate from salient red/dark union."""
    hsv = cv2.cvtColor(bgr, cv2.COLOR_BGR2HSV)
    lower1 = np.array([0, 40, 40])
    upper1 = np.array([18, 255, 255])
    lower2 = np.array([160, 40, 40])
    upper2 = np.array([180, 255, 255])
    m = cv2.inRange(hsv, lower1, upper1) | cv2.inRange(hsv, lower2, upper2)
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    return float(np.mean(m > 0))
