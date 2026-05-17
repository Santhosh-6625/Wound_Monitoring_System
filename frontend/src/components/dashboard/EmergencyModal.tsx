import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, X } from "lucide-react";
import { MapContainer, Marker, Popup, TileLayer } from "react-leaflet";
import type { Hospital } from "../../types/dashboard";

type Props = {
  open: boolean;
  onClose: () => void;
  loc: { lat: number; lon: number } | null;
  hospitals: Hospital[];
};

export function EmergencyModal({ open, onClose, loc, hospitals }: Props) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border-2 border-rose-500/60 bg-navy p-6 shadow-[0_0_60px_rgba(244,63,94,0.4)]"
          >
            <motion.div
              className="pointer-events-none absolute inset-0 rounded-2xl border-2 border-rose-400"
              animate={{ opacity: [0.4, 1, 0.4] }}
              transition={{ duration: 1.2, repeat: Infinity }}
            />
            <button
              type="button"
              onClick={onClose}
              className="absolute right-4 top-4 rounded-lg bg-white/10 p-2 text-white hover:bg-white/20"
              aria-label="Close"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="relative flex items-start gap-3">
              <motion.div
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ repeat: Infinity, duration: 1 }}
                className="rounded-full bg-rose-500/30 p-3"
              >
                <AlertTriangle className="h-8 w-8 text-rose-400" />
              </motion.div>
              <div>
                <h3 className="font-display text-2xl font-bold text-rose-200">
                  Consult a doctor immediately
                </h3>
                <p className="mt-2 text-sm text-slate-300">
                  Elevated wound risk detected. This is not a diagnosis. If you have fever,
                  spreading redness, severe pain, or pus, contact emergency services now.
                </p>
              </div>
            </div>
            {loc && hospitals.length > 0 && (
              <div className="relative mt-6 h-64 overflow-hidden rounded-xl border border-rose-500/30">
                <MapContainer
                  center={[loc.lat, loc.lon]}
                  zoom={12}
                  style={{ height: "100%", width: "100%" }}
                  scrollWheelZoom={false}
                >
                  <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                  <Marker position={[loc.lat, loc.lon]}>
                    <Popup>You</Popup>
                  </Marker>
                  {hospitals.map((h) => (
                    <Marker key={`${h.name}-${h.lat}`} position={[h.lat, h.lon]}>
                      <Popup>{h.name}</Popup>
                    </Marker>
                  ))}
                </MapContainer>
              </div>
            )}
            <div className="relative mt-6 flex justify-end">
              <motion.button
                whileHover={{ scale: 1.03 }}
                type="button"
                onClick={onClose}
                className="rounded-xl bg-slate-700 px-5 py-2.5 text-sm font-semibold text-white"
              >
                Acknowledge
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
