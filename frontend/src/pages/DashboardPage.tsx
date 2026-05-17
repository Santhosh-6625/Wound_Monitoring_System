import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import L from "leaflet";
import { useNavigate } from "react-router-dom";
import { parseFastApiError } from "../apiHint";
import { DashboardShell } from "../components/dashboard/DashboardShell";
import { EmergencyModal } from "../components/dashboard/EmergencyModal";
import { ExplainabilitySection } from "../components/dashboard/ExplainabilitySection";
import { HealingTrendChart } from "../components/dashboard/HealingTrendChart";
import { HeroSection } from "../components/dashboard/HeroSection";
import { HistoryPanel } from "../components/dashboard/HistoryPanel";
import { HospitalSection } from "../components/dashboard/HospitalSection";
import { PredictionCard } from "../components/dashboard/PredictionCard";
import { RecommendationsSection } from "../components/dashboard/RecommendationsSection";
import { UploadSection } from "../components/dashboard/UploadSection";
import { VoiceAssistant } from "../components/dashboard/VoiceAssistant";
import { apiFetch, useAuth, type User } from "../auth";
import type {
  AssessmentRow,
  Hospital,
  NavSection,
  PredictResult,
} from "../types/dashboard";

const SECTION_IDS: Record<NavSection, string> = {
  dashboard: "section-dashboard",
  upload: "section-upload",
  tracker: "section-tracker",
  reports: "section-reports",
  history: "section-history",
  hospitals: "section-hospitals",
};

function useTheme() {
  const [dark, setDark] = useState(() => {
    if (typeof document === "undefined") return true;
    const stored = localStorage.getItem("wound_theme");
    if (stored === "light") return false;
    return true;
  });
  useEffect(() => {
    if (dark) document.documentElement.classList.add("dark");
    else document.documentElement.classList.remove("dark");
  }, [dark]);

  const toggle = () => {
    setDark((d) => {
      const next = !d;
      localStorage.setItem("wound_theme", next ? "dark" : "light");
      return next;
    });
  };
  return { dark, toggle };
}

export default function DashboardPage() {
  const { token, user, logout, setAuth } = useAuth();
  const nav = useNavigate();
  const { dark, toggle } = useTheme();
  const [activeNav, setActiveNav] = useState<NavSection>("dashboard");
  const [caseName, setCaseName] = useState("Primary Wound");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PredictResult | null>(null);
  const [history, setHistory] = useState<AssessmentRow[]>([]);
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [loc, setLoc] = useState<{ lat: number; lon: number } | null>(null);
  const [locationLabel, setLocationLabel] = useState("");
  const [hospitalLoading, setHospitalLoading] = useState(false);
  const [hospitalError, setHospitalError] = useState<string | null>(null);
  const [emergencyOpen, setEmergencyOpen] = useState(false);

  const scrollTo = (section: NavSection) => {
    setActiveNav(section);
    const id = SECTION_IDS[section];
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  useEffect(() => {
    if (!token) return;
    void (async () => {
      try {
        const me = await apiFetch("/api/auth/me", { token });
        setAuth(token, me as User);
      } catch {
        logout();
        nav("/login");
      }
    })();
  }, [token, setAuth, logout, nav]);

  const loadHistory = useCallback(async () => {
    if (!token) return;
    const rows = (await apiFetch(
      `/api/assessments?case_name=${encodeURIComponent(caseName)}`,
      { token }
    )) as AssessmentRow[];
    setHistory(rows);
  }, [token, caseName]);

  useEffect(() => {
    void loadHistory();
  }, [loadHistory]);

  const shapBars = useMemo(() => {
    if (!result?.shap) return [];
    return Object.entries(result.shap)
      .filter(([, v]) => typeof v === "number")
      .map(([name, value]) => ({ name: name.replace(/_/g, " "), value: value as number }));
  }, [result]);

  const fetchHospitals = useCallback(
    (openEmergency = false) => {
      if (!token) return;

      if (!navigator.geolocation) {
        setHospitalError("Geolocation is not supported in this browser.");
        return;
      }

      setHospitalLoading(true);
      setHospitalError(null);
      setHospitals([]);
      scrollTo("hospitals");

      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const lat = pos.coords.latitude;
          const lon = pos.coords.longitude;
          setLoc({ lat, lon });
          try {
            const res = await fetch(
              `/api/hospitals/nearby?lat=${lat}&lon=${lon}`,
              { headers: { Authorization: `Bearer ${token}` } }
            );
            const body = await res.text();
            if (!res.ok) {
              setHospitalError(parseFastApiError(body));
              setHospitals([]);
              return;
            }
            const h = JSON.parse(body) as {
              hospitals: Hospital[];
              location_label?: string;
            };
            setHospitals(h.hospitals ?? []);
            setLocationLabel(h.location_label ?? "");
            if (openEmergency && (h.hospitals?.length ?? 0) > 0) {
              setEmergencyOpen(true);
            }
          } catch (e) {
            setHospitalError((e as Error).message || "Failed to load hospitals.");
            setHospitals([]);
          } finally {
            setHospitalLoading(false);
          }
        },
        (geoErr) => {
          setHospitalLoading(false);
          const code = geoErr.code;
          if (code === 1) {
            setHospitalError(
              "Location permission denied. Allow location access in your browser, then try again."
            );
          } else if (code === 2) {
            setHospitalError("Location unavailable. Check GPS / network and try again.");
          } else {
            setHospitalError("Could not read your location. Try again.");
          }
        },
        { enableHighAccuracy: true, timeout: 20000, maximumAge: 60000 }
      );
    },
    [token]
  );

  async function onPredict() {
    if (!token || !file) return;
    setLoading(true);
    setResult(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("case_name", caseName);
      const res = await fetch("/api/predict", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });
      if (!res.ok) throw new Error(await res.text());
      const data = (await res.json()) as PredictResult;
      setResult(data);
      if (data.show_hospital_alert) fetchHospitals(true);
      await loadHistory();
      scrollTo("reports");
    } catch (e) {
      alert((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  if (!token) {
    nav("/login");
    return null;
  }

  return (
    <DashboardShell
      userName={user?.name}
      dark={dark}
      onToggleTheme={toggle}
      onLogout={() => {
        logout();
        nav("/login");
      }}
      activeNav={activeNav}
      onNav={scrollTo}
    >
      <div id="section-dashboard" className="space-y-5">
        <HeroSection result={result} history={history} caseName={caseName} />
      </div>

      <motion.div className="grid gap-5 xl:grid-cols-[1.4fr_0.6fr]">
        <UploadSection
          caseName={caseName}
          onCaseNameChange={setCaseName}
          file={file}
          onFileChange={setFile}
          loading={loading}
          onPredict={() => void onPredict()}
        />
        <VoiceAssistant result={result} />
      </motion.div>

      <AnimatePresence mode="wait">
        {result && (
          <div className="space-y-5">
            <PredictionCard result={result} />
            <ExplainabilitySection result={result} shapBars={shapBars} />
            <RecommendationsSection result={result} />
          </div>
        )}
      </AnimatePresence>

      <HealingTrendChart history={history} caseName={caseName} />
      <HistoryPanel history={history} />

      <HospitalSection
        loc={loc}
        hospitals={hospitals}
        locationLabel={locationLabel}
        loading={hospitalLoading}
        error={hospitalError}
        onFindHospitals={() => fetchHospitals(false)}
      />

      <EmergencyModal
        open={emergencyOpen}
        onClose={() => setEmergencyOpen(false)}
        loc={loc}
        hospitals={hospitals}
      />
    </DashboardShell>
  );
}

// Leaflet default icon fix for Vite bundlers
// @ts-expect-error legacy leaflet property
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});
