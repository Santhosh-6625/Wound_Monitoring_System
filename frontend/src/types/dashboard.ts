export type PredictResult = {
  assessment_id: number;
  predicted_class: string;
  confidence: number;
  severity_score: number;
  probabilities: Record<string, number>;
  analysis: Record<string, number>;
  shap: Record<string, number | string>;
  heatmap_url: string | null;
  recommendation_en: string;
  recommendation_kn: string;
  voice_text_en: string;
  voice_text_kn?: string;
  show_hospital_alert: boolean;
  disclaimer: string;
};

export type AssessmentRow = {
  id: number;
  case_name: string;
  predicted_class: string;
  confidence: number;
  severity_score: number;
  created_at: string;
};

export type Hospital = {
  name: string;
  lat: number;
  lon: number;
  address?: string;
  distance_km?: number;
};

export type NavSection =
  | "dashboard"
  | "upload"
  | "tracker"
  | "reports"
  | "history"
  | "hospitals";
