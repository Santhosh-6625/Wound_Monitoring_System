"""
Central paths for the ML pipeline.
Adjust DATASET_ROOT if your CO2Wounds-V2 folder lives elsewhere.
"""
from pathlib import Path

# Repo root = parent of ml/
ROOT = Path(__file__).resolve().parent.parent

# Default dataset location (CO2Wounds-V2 layout)
DATASET_ROOT = ROOT / "dataset" / (
    "CO2Wounds-V2 Extended Chronic Wounds Dataset From Leprosy Patients"
)

ANNOTATIONS_JSON = DATASET_ROOT / "annotations" / "annotations.json"
IMGS_DIR = DATASET_ROOT / "imgs"
ARTIFACTS_DIR = ROOT / "ml" / "artifacts"
LABELS_CSV = ARTIFACTS_DIR / "labels.csv"
MODEL_H5 = ARTIFACTS_DIR / "wound_model.h5"
MODEL_PKL = ARTIFACTS_DIR / "wound_model.pkl"
TRAINING_PLOTS_DIR = ARTIFACTS_DIR / "plots"

IMG_SIZE = (224, 224)
CLASS_NAMES = ["Healing", "Stable", "Worsening", "Possibly_Infected"]
