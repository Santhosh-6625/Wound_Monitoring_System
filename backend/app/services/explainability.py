"""
Model loading + Grad-CAM + lightweight SHAP-style attribution.

Full-resolution SHAP DeepExplainer is often too heavy on CPU; we expose:
  - grad_cam heatmap (clinical-style saliency)
  - mean(|SHAP|) per-class on a downscaled copy (64px) for a compact bar chart
"""
from __future__ import annotations

import cv2
import numpy as np
import shap
import tensorflow as tf
from tensorflow import keras
from tensorflow.keras import Model


def _find_last_conv_layer(inner: keras.Model) -> str:
    for layer in reversed(inner.layers):
        out = layer.output_shape
        if isinstance(out, list):
            continue
        if len(out) == 4:
            return layer.name
    return inner.layers[0].name


def make_grad_cam(model: keras.Model, img_preprocessed: np.ndarray, pred_index: int):
    """
    img_preprocessed: shape (1, H, W, 3) already MobileNet-preprocessed.
    """
    inner = model.layers[1]
    last_conv_name = _find_last_conv_layer(inner)
    conv_layer = inner.get_layer(last_conv_name)
    grad_model = Model(
        inputs=model.input,
        outputs=[conv_layer.output, model.output],
    )

    img_tensor = tf.convert_to_tensor(img_preprocessed, dtype=tf.float32)

    with tf.GradientTape() as tape:
        conv_out, preds = grad_model(img_tensor)
        class_channel = preds[:, pred_index]

    grads = tape.gradient(class_channel, conv_out)
    pooled = tf.reduce_mean(grads, axis=(1, 2))

    conv_out = conv_out[0]
    heatmap = tf.reduce_sum(tf.multiply(pooled[0], conv_out), axis=-1).numpy()
    heatmap = np.maximum(heatmap, 0)
    if heatmap.max() > 0:
        heatmap /= heatmap.max()
    return heatmap


def heatmap_to_overlay(
    bgr_uint8: np.ndarray, heatmap: np.ndarray, target_size=(224, 224)
) -> np.ndarray:
    h, w = target_size[1], target_size[0]
    resized = cv2.resize(heatmap, (w, h))
    heatmap_uint8 = np.uint8(255 * resized)
    jet = cv2.applyColorMap(heatmap_uint8, cv2.COLORMAP_JET)
    base = cv2.resize(bgr_uint8, (w, h))
    out = cv2.addWeighted(base, 0.65, jet, 0.35, 0)
    return out


def shap_downscaled_means(
    model: keras.Model,
    img_preprocessed: np.ndarray,
    class_names: list[str],
    background_small: np.ndarray,
) -> dict:
    """
    Computes approximate per-class attribution energy using SHAP GradientExplainer
    on 64x64 inputs (separate trace — ranking only, same weights).
    """
    small_h = 64
    x = tf.image.resize(img_preprocessed, (small_h, small_h))

    inner = model.layers[1]
    inner.trainable = False
    inp = keras.Input(shape=(small_h, small_h, 3))
    small_inner = inner(inp, training=False)
    gap = keras.layers.GlobalAveragePooling2D()(small_inner)
    xdrop = keras.layers.Dropout(0.0)(gap)
    out = model.layers[-1](xdrop)  # reuse final Dense weights
    small_model = keras.Model(inp, out)
    small_model.layers[-1].set_weights(model.layers[-1].get_weights())

    bg = tf.image.resize(background_small, (small_h, small_h))

    explainer = shap.GradientExplainer(small_model, bg.numpy())
    xn = x.numpy()
    try:
        sv = explainer.shap_values(xn)
    except Exception:  # noqa: BLE001
        exp = explainer(xn)
        sv = exp.values if hasattr(exp, "values") else exp

    if not isinstance(sv, (list, tuple)):
        raise RuntimeError("Unexpected SHAP return type")

    means = {}
    for i, name in enumerate(class_names):
        arr = sv[i][0]
        means[name] = float(np.mean(np.abs(arr)))
    return means
