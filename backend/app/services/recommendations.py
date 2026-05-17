"""
Multilingual care recommendations (English + Kannada).
Templates are paired so the UI can show both languages clearly.
"""
from __future__ import annotations

RECOMMENDATIONS: dict[str, dict[str, str]] = {
    "Healing": {
        "en": (
            "The image pattern suggests a healing trajectory. Keep the wound clean and dry, "
            "follow your clinician's dressing plan, and photograph it weekly for your log."
        ),
        "kn": (
            "ಚಿತ್ರದ ಆಧಾರದ ಮೇಲೆ ಗಾಯವು ಆರೋಗ್ಯಕರವಾಗಿ ಗುಣವಾಗುತ್ತಿದೆ ಎಂದು ತೋರುತ್ತದೆ. ಗಾಯವನ್ನು "
            "ಶುಚಿಯಾಗಿ ಮತ್ತು ಒಣವಾಗಿ ಇಡಿ, ವೈದ್ಯರು ಹೇಳಿದ ಬ್ಯಾಂಡೇಜ್ ಚಿಕಿತ್ಸೆಯನ್ನು ಅನುಸರಿಸಿ, "
            "ಪ್ರಗತಿಯನ್ನು ನೋಡಲು ಪ್ರತಿ ವಾರ ಫೋಟೋ ತೆಗೆಯಿರಿ."
        ),
    },
    "Stable": {
        "en": (
            "Findings look broadly stable. Continue routine care, monitor for new redness, "
            "warmth, swelling, or fever, and seek review if anything changes."
        ),
        "kn": (
            "ಸ್ಥಿತಿ ಸ್ಥಿರವಾಗಿರುವಂತೆ ಕಾಣುತ್ತದೆ. ಸಾಮಾನ್ಯ ಆರೈಕೆಯನ್ನು ಮುಂದುವರಿಸಿ, ಹೊಸದಾದ "
            "ಕೆಂಪು ಬಣ್ಣ, ಉಷ್ಣತೆ, ಊತ ಅಥವಾ ಜ್ವರ ಕಂಡುಬಂದರೆ ಗಮನಿಸಿ, ಬದಲಾವಣೆ ಇದ್ದರೆ ವೈದ್ಯರನ್ನು "
            "ಕಾಣಿರಿ."
        ),
    },
    "Worsening": {
        "en": (
            "Features suggest the wound may be worsening. Arrange a clinical review soon, "
            "avoid home chemicals on the wound, and watch for spreading redness or pain."
        ),
        "kn": (
            "ಲಕ್ಷಣಗಳು ಗಾಯವು ಹದಗೆಡುತ್ತಿರಬಹುದು ಎಂದು ಸೂಚಿಸುತ್ತವೆ. ಶೀಘ್ರದಲ್ಲೇ ವೈದ್ಯರನ್ನು "
            "ಭೇಟಿಯಾಗಿ, ಮನೆಯ ರಾಸಾಯನಿಕಗಳನ್ನು ಗಾಯಕ್ಕೆ ಬಳಸಬೇಡಿ, ಕೆಂಪು ಬಣ್ಣ ಹರಡುವಿಕೆ ಅಥವಾ "
            "ನೋವನ್ನು ಗಮನಿಸಿ."
        ),
    },
    "Possibly_Infected": {
        "en": (
            "Possible infection indicators were flagged by the model and color analysis. "
            "This is not a diagnosis. Seek urgent medical care if you have fever, rapidly "
            "spreading redness, severe pain, or pus."
        ),
        "kn": (
            "ಮಾದರಿ ಮತ್ತು ಬಣ್ಣ ವಿಶ್ಲೇಷಣೆಯು ಸಂಕ್ರಮಣದ ಸಾಧ್ಯತೆಯನ್ನು ಸೂಚಿಸುತ್ತದೆ. ಇದು ರೋಗನಿರ್ಣಯ "
            "ಅಲ್ಲ. ಜ್ವರ, ತ್ವರಿತವಾಗಿ ಹರಡುವ ಕೆಂಪು ಬಣ್ಣ, ತೀವ್ರ ನೋವು ಅಥವಾ ಸೀಸೆ ಕಂಡುಬಂದರೆ ತಕ್ಷಣ "
            "ವೈದ್ಯರನ್ನು ಸಂಪರ್ಕಿಸಿ."
        ),
    },
}


CLASS_LABEL_KN: dict[str, str] = {
    "Healing": "ಗುಣವಾಗುತ್ತಿದೆ",
    "Stable": "ಸ್ಥಿರ",
    "Worsening": "ಹದಗೆಡುತ್ತಿದೆ",
    "Possibly_Infected": "ಸಂಕ್ರಮಣದ ಸಾಧ್ಯತೆ",
}


def get_recommendations(predicted_class: str) -> tuple[str, str]:
    row = RECOMMENDATIONS.get(
        predicted_class, RECOMMENDATIONS["Stable"]
    )
    return row["en"], row["kn"]


def build_voice_text_kn(predicted_class: str, confidence: float, rec_kn: str) -> str:
    label = CLASS_LABEL_KN.get(predicted_class, CLASS_LABEL_KN["Stable"])
    pct = round(confidence * 100)
    return (
        f"ಮಾದರಿಯ ಫಲಿತಾಂಶ: {label}. "
        f"ವಿಶ್ವಾಸಾರ್ಹತೆ ಸುಮಾರು {pct} ಶೇಕಡು. "
        f"{rec_kn}"
    )


def severity_from_prediction(
    predicted_class: str, confidence: float, analysis: dict
) -> float:
    """
    Scalar 0–100 for UI graphs. Combines model outcome with simple CV cues.
    """
    base = {
        "Healing": 22,
        "Stable": 45,
        "Worsening": 72,
        "Possibly_Infected": 92,
    }.get(predicted_class, 50)
    redness = float(analysis.get("redness_ratio", 0)) * 40
    score = min(100.0, base * 0.65 + confidence * 20 + redness * 0.35)
    return round(score, 1)


def should_alert_hospitals(predicted_class: str, severity: float) -> bool:
    return predicted_class in {"Worsening", "Possibly_Infected"} or severity >= 80
