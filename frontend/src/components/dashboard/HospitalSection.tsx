import { motion } from "framer-motion";
import { AlertCircle, ExternalLink, Loader2, MapPin, Navigation } from "lucide-react";
import { MapContainer, Marker, Popup, TileLayer } from "react-leaflet";
import type { Hospital } from "../../types/dashboard";
import { GlassCard } from "../ui/GlassCard";

type Props = {
  loc: { lat: number; lon: number } | null;
  hospitals: Hospital[];
  locationLabel?: string;
  loading?: boolean;
  error?: string | null;
  onFindHospitals: () => void;
};

export function HospitalSection({
  loc,
  hospitals,
  locationLabel,
  loading,
  error,
  onFindHospitals,
}: Props) {
  return (
    <GlassCard id="section-hospitals" delay={0.16}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            Nearby hospitals
          </h3>
          <p className="text-xs text-slate-500">
            Uses your browser location · OpenStreetMap data
          </p>
          {locationLabel && (
            <p className="mt-1 text-xs text-cyan-700 dark:text-cyan-300 line-clamp-2">
              Near: {locationLabel}
            </p>
          )}
        </div>
        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          type="button"
          disabled={loading}
          onClick={onFindHospitals}
          className="flex items-center gap-2 rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-4 py-2 text-sm font-semibold text-cyan-800 disabled:opacity-50 dark:text-cyan-200"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <MapPin className="h-4 w-4" />
          )}
          {loading ? "Searching…" : "Find near me"}
        </motion.button>
      </div>

      {error && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-4 flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-700 dark:text-rose-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </motion.div>
      )}

      {!loading && !error && loc && hospitals.length === 0 && (
        <p className="mt-4 text-sm text-slate-500">
          No hospitals found in this area. Try again outdoors or allow location access in your
          browser.
        </p>
      )}

      {loc && hospitals.length > 0 && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          className="mt-4 h-56 overflow-hidden rounded-2xl border border-cyan-500/20"
        >
          <MapContainer
            center={[loc.lat, loc.lon]}
            zoom={12}
            style={{ height: "100%", width: "100%" }}
            scrollWheelZoom={false}
          >
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            <Marker position={[loc.lat, loc.lon]}>
              <Popup>Your location</Popup>
            </Marker>
            {hospitals.map((h) => (
              <Marker key={`${h.name}-${h.lat}-${h.lon}`} position={[h.lat, h.lon]}>
                <Popup>{h.name}</Popup>
              </Marker>
            ))}
          </MapContainer>
        </motion.div>
      )}

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {hospitals.map((h, i) => (
          <motion.div
            key={`${h.name}-${h.lat}-${h.lon}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            whileHover={{ y: -2 }}
            className="rounded-xl border border-white/10 bg-white/50 p-4 dark:bg-navy/50"
          >
            <p className="font-semibold text-slate-800 dark:text-white">{h.name}</p>
            {h.distance_km != null && (
              <p className="mt-0.5 text-xs font-medium text-cyan-600 dark:text-cyan-300">
                ~{h.distance_km} km away
              </p>
            )}
            {h.address && (
              <p className="mt-1 text-xs text-slate-500 line-clamp-2">{h.address}</p>
            )}
            <motion.a
              whileHover={{ scale: 1.02 }}
              href={`https://www.google.com/maps/dir/?api=1&destination=${h.lat},${h.lon}`}
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 px-3 py-1.5 text-xs font-semibold text-white"
            >
              <Navigation className="h-3.5 w-3.5" />
              Navigate
              <ExternalLink className="h-3 w-3 opacity-70" />
            </motion.a>
          </motion.div>
        ))}
      </div>
    </GlassCard>
  );
}
