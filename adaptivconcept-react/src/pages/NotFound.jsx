import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion as Motion } from "framer-motion";
import {
  Home,
  ArrowLeft,
  FolderKanban,
  Cpu,
  Gamepad2,
  Mail,
  Terminal,
} from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import FLFontCarousel from "../components/FLFontCarousel";
import Glitch from "../components/Glitch";

const QUICK_ROUTES = [
  { label: "Project Board", path: "/projects", icon: FolderKanban },
  { label: "Tech Wall", path: "/tech-wall", icon: Cpu },
  { label: "Dev Arcade", path: "/arcade", icon: Gamepad2 },
  { label: "Contact", path: "/contact", icon: Mail },
];

const NotFound = () => {
  const { themeColor, activeFontFamily, activeFontScale } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const isHighContrast =
    themeColor.washType === "coal" || themeColor.washType === "light";
  const contrastColor = themeColor.washType === "coal" ? "#ffffff" : "#111111";
  const accentColor = isHighContrast ? contrastColor : themeColor.value;
  const ctaTextColor =
    themeColor.onColor ||
    (themeColor.washType === "light" ? "#111111" : "#ffffff");

  return (
    <Motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen pt-32 pb-24 px-6 flex items-center justify-center relative overflow-hidden"
    >
      <div className="absolute inset-0 pointer-events-none opacity-5 select-none flex items-center justify-center overflow-hidden">
        <FLFontCarousel size="text-[22vw]" speed={28} />
      </div>

      <div className="container mx-auto max-w-4xl relative z-10">
        <div className="glass-card rounded-[36px] md:rounded-[52px] p-8 sm:p-12 md:p-16 border border-theme relative overflow-hidden shadow-2xl text-center">
          <div
            className="absolute -top-24 -right-24 w-64 h-64 blur-[110px] rounded-full pointer-events-none"
            style={{ backgroundColor: `${themeColor.value}26` }}
          />
          <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-adaptiv-orange/10 blur-[110px] rounded-full pointer-events-none" />

          <div className="relative z-10 flex flex-col items-center">
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-theme text-[10px] font-black uppercase tracking-[0.3em] border border-theme mb-6">
              <span className="w-2 h-2 rounded-full bg-adaptiv-orange animate-pulse" />
              Signal Lost // HTTP 404
            </span>

            <Glitch className="mb-3" speed={1.2}>
              <h1
                className="text-7xl sm:text-9xl font-black tracking-tighter leading-none select-none"
                style={{
                  fontFamily: activeFontFamily || "'Comfortaa', sans-serif",
                  fontSize: activeFontScale
                    ? `calc(clamp(4.5rem, 12vw, 8.5rem) * ${activeFontScale})`
                    : undefined,
                  color: accentColor,
                  textShadow: "var(--heading-shadow)",
                }}
              >
                404
              </h1>
            </Glitch>

            <h2
              className="text-2xl sm:text-4xl font-comfortaa font-bold tracking-tight mb-4"
              style={{ color: "var(--text-h)" }}
            >
              Route Outside Known Architecture
            </h2>

            <p className="text-low text-sm sm:text-base max-w-xl leading-relaxed font-poppins mb-6">
              The endpoint you requested isn&apos;t mapped in this portfolio build
              or may have moved to a new sector.
            </p>

            <div
              className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-2xl border border-theme font-mono text-xs text-high max-w-full overflow-x-auto mb-8"
              style={{ backgroundColor: "var(--input-bg)" }}
            >
              <Terminal size={14} style={{ color: accentColor }} className="shrink-0" />
              <span className="text-low">GET</span>
              <span className="truncate font-semibold">{location.pathname}</span>
              <span className="text-adaptiv-orange font-bold shrink-0">→ 404</span>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full sm:w-auto mb-10">
              <Link
                to="/"
                className="w-full sm:w-auto px-8 py-4 rounded-2xl font-black text-sm flex items-center justify-center gap-2.5 transition-all hover:scale-[1.02] active:scale-[0.98]"
                style={{
                  backgroundColor: themeColor.value,
                  color: ctaTextColor,
                  boxShadow: `0 18px 36px -12px ${themeColor.value}66`,
                }}
              >
                <Home size={18} />
                Return Home
              </Link>

              <button
                type="button"
                onClick={() => navigate(-1)}
                className="w-full sm:w-auto px-7 py-4 rounded-2xl border border-theme glass-theme text-high font-bold text-sm flex items-center justify-center gap-2.5 hover:border-adaptiv-orange/40 btn-adaptive-hover transition-all"
              >
                <ArrowLeft size={18} />
                Go Back
              </button>
            </div>

            <div className="w-full pt-8 border-t border-theme">
              <p className="text-[10px] font-black text-low uppercase tracking-[0.25em] mb-4">
                Navigate Known Sectors
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {QUICK_ROUTES.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      className="flex items-center justify-center gap-2 px-4 py-3 rounded-2xl border border-theme bg-white/5 text-high text-xs font-bold hover:border-adaptiv-orange/40 btn-adaptive-hover transition-all"
                    >
                      <Icon size={15} style={{ color: accentColor }} />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Motion.div>
  );
};

export default NotFound;
