"""
STEP 3–4: Transfer-learning classifier + artifacts (H5 + pickle metadata).

Run (after prepare_labels.py):
  python ml/train.py

Optional env:
  EPOCHS=30
"""
from __future__ import annotations

import os
import sys
from pathlib import Path

import joblib
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
import tensorflow as tf
from sklearn.metrics import classification_report, confusion_matrix
from sklearn.model_selection import train_test_split
from tensorflow import keras
from tensorflow.keras import layers
from tensorflow.keras.applications.mobilenet_v2 import MobileNetV2, preprocess_input

ML_DIR = Path(__file__).resolve().parent
ROOT = ML_DIR.parent
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from ml.config import (  # noqa: E402
    ARTIFACTS_DIR,
    CLASS_NAMES,
    IMGS_DIR,
    LABELS_CSV,
    MODEL_H5,
    MODEL_PKL,
    TRAINING_PLOTS_DIR,
    IMG_SIZE,
)


def build_model(num_classes: int) -> keras.Model:
    base = MobileNetV2(
        include_top=False,
        weights="imagenet",
        input_shape=(*IMG_SIZE, 3),
        pooling=None,
    )
    base.trainable = False
    inputs = keras.Input(shape=(*IMG_SIZE, 3))
    x = base(inputs, training=False)
    x = layers.GlobalAveragePooling2D()(x)
    x = layers.Dropout(0.3)(x)
    outputs = layers.Dense(num_classes, activation="softmax")(x)
    model = keras.Model(inputs, outputs)
    model.compile(
        optimizer=keras.optimizers.Adam(learning_rate=1e-3),
        loss="sparse_categorical_crossentropy",
        metrics=["accuracy"],
    )
    return model


def load_dataset(df: pd.DataFrame):
    paths = [str(IMGS_DIR / fn) for fn in df["file_name"].values]
    labels = df["label_idx"].values.astype(np.int32)

    def read_one():
        for p, y in zip(paths, labels):
            raw = tf.io.read_file(p)
            img = tf.image.decode_image(raw, channels=3, expand_animations=False)
            img.set_shape([None, None, 3])
            img = tf.image.resize(img, IMG_SIZE)
            yield img, y

    ds = tf.data.Dataset.from_generator(
        lambda: read_one(),
        output_signature=(
            tf.TensorSpec(shape=(*IMG_SIZE, 3), dtype=tf.float32),
            tf.TensorSpec(shape=(), dtype=tf.int32),
        ),
    )
    return ds, len(paths)


def augment(image, label):
    image = preprocess_input(image)
    image = tf.image.random_flip_left_right(image)
    image = tf.image.random_brightness(image, 0.08)
    image = tf.image.random_contrast(image, 0.9, 1.1)
    return image, label


def just_preprocess(image, label):
    return preprocess_input(image), label


def main():
    if not LABELS_CSV.is_file():
        raise FileNotFoundError(f"Run prepare_labels first. Missing {LABELS_CSV}")

    ARTIFACTS_DIR.mkdir(parents=True, exist_ok=True)
    TRAINING_PLOTS_DIR.mkdir(parents=True, exist_ok=True)

    df = pd.read_csv(LABELS_CSV)
    train_df, val_df = train_test_split(
        df, test_size=0.2, random_state=42, stratify=df["label_idx"]
    )

    train_ds, n_train = load_dataset(train_df)
    val_ds, n_val = load_dataset(val_df)

    batch = 16
    train_ds = (
        train_ds.shuffle(min(512, n_train))
        .map(augment, num_parallel_calls=tf.data.AUTOTUNE)
        .batch(batch)
        .prefetch(tf.data.AUTOTUNE)
    )
    val_ds = (
        val_ds.map(just_preprocess, num_parallel_calls=tf.data.AUTOTUNE)
        .batch(batch)
        .prefetch(tf.data.AUTOTUNE)
    )

    model = build_model(num_classes=len(CLASS_NAMES))
    epochs = int(os.environ.get("EPOCHS", "25"))

    history = model.fit(train_ds, validation_data=val_ds, epochs=epochs, verbose=1)

    # Fine-tune last ~30 layers of MobileNet
    base = model.layers[1]
    base.trainable = True
    for layer in base.layers[:-30]:
        layer.trainable = False
    model.compile(
        optimizer=keras.optimizers.Adam(learning_rate=1e-5),
        loss="sparse_categorical_crossentropy",
        metrics=["accuracy"],
    )
    model.fit(train_ds, validation_data=val_ds, epochs=max(5, epochs // 5), verbose=1)

    model.save(MODEL_H5)

    # Validation metrics
    y_true = val_df["label_idx"].values.astype(int)
    val_paths = [str(IMGS_DIR / fn) for fn in val_df["file_name"].values]

    def read_batch(paths_batch):
        imgs = []
        for p in paths_batch:
            img = keras.utils.load_img(p, target_size=IMG_SIZE)
            arr = keras.utils.img_to_array(img)
            imgs.append(arr)
        x = np.stack(imgs, axis=0)
        return preprocess_input(x)

    preds = []
    bs = 32
    for i in range(0, len(val_paths), bs):
        xb = read_batch(val_paths[i : i + bs])
        preds.append(np.argmax(model.predict(xb, verbose=0), axis=-1))
    y_pred = np.concatenate(preds, axis=0)

    cm = confusion_matrix(y_true, y_pred)
    fig, ax = plt.subplots(figsize=(6, 5))
    im = ax.imshow(cm, cmap="Blues")
    ax.set_xticks(range(len(CLASS_NAMES)))
    ax.set_yticks(range(len(CLASS_NAMES)))
    ax.set_xticklabels(CLASS_NAMES, rotation=45, ha="right")
    ax.set_yticklabels(CLASS_NAMES)
    ax.set_ylabel("True")
    ax.set_xlabel("Predicted")
    for i in range(cm.shape[0]):
        for j in range(cm.shape[1]):
            ax.text(j, i, int(cm[i, j]), ha="center", va="center", color="navy")
    fig.colorbar(im, ax=ax)
    fig.tight_layout()
    fig.savefig(TRAINING_PLOTS_DIR / "confusion_matrix.png", dpi=150)
    plt.close(fig)

    report = classification_report(
        y_true, y_pred, target_names=CLASS_NAMES, digits=3
    )
    (TRAINING_PLOTS_DIR / "classification_report.txt").write_text(report, encoding="utf-8")

    hist = history.history
    fig, ax = plt.subplots(1, 2, figsize=(10, 4))
    ax[0].plot(hist["loss"], label="train")
    ax[0].plot(hist["val_loss"], label="val")
    ax[0].set_title("Loss")
    ax[0].legend()
    ax[1].plot(hist["accuracy"], label="train")
    ax[1].plot(hist["val_accuracy"], label="val")
    ax[1].set_title("Accuracy")
    ax[1].legend()
    fig.tight_layout()
    fig.savefig(TRAINING_PLOTS_DIR / "training_curves.png", dpi=150)
    plt.close(fig)

    bundle = {
        "class_names": CLASS_NAMES,
        "img_size": IMG_SIZE,
        "keras_model_path": str(MODEL_H5.resolve()),
        "framework": "tensorflow-keras",
    }
    joblib.dump(bundle, MODEL_PKL)
    print(f"Saved model to {MODEL_H5} and metadata to {MODEL_PKL}")


if __name__ == "__main__":
    main()
