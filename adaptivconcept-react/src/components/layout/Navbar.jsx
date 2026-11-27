import React, { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Home,
  FolderKanban,
  Newspaper,
  FileUser,
  Mail,
  Menu,
  X,
  Handshake,
} from "lucide-react";
import { motion } from "framer-motion";
import { useTheme } from "../../context/ThemeContext";
import FLFontCarousel from "../FLFontCarousel";
import UISettingsButton from "./UISettingsButton";
import "./Navbar.css";
import "../../pages/GamingArcade.css";

const Navbar = ({ onOpenSettings }) => {
  const { themeColor, nextColor } = useTheme();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navRef = useRef(null);
  const isActive = (path) => location.pathname === path;

  useEffect(() => {
    const el = navRef.current;
    if (!el || typeof document === "undefined") return undefined;

    const updateNavHeight = () => {
      const height = el.getBoundingClientRect().height;
      if (height > 0) {
        document.documentElement.style.setProperty("--navbar-height", `${height}px`);
      }
    };

    updateNavHeight();

    let observer;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(updateNavHeight);
      observer.observe(el);
    }
    window.addEventListener("resize", updateNavHeight);

    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", updateNavHeight);
    };
  }, []);

  return (
    <>
      <nav
        ref={navRef}
        className="fixed top-0 left-0 w-full z-50 transition-all duration-500 border-b px-4 sm:px-6 xl:px-8 py-3"
        style={{
          backgroundColor: `var(--glass-bg)`,
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          borderBottomColor: `var(--glass-border)`,
        }}
      >
        <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-4">
          {/* Brand */}
          <Link
            className="flex items-center gap-2.5 group shrink-0"
            to="/"
            onClick={() => setIsMenuOpen(false)}
          >
            <img
              src="/media/Adaptiv Media Concept Logo.png"
              alt="Adaptivconcept FL Logo"
              className="navbar-logo cursor-pointer !h-9 w-auto"
              onClick={(e) => {
                e.preventDefault();
                nextColor();
              }}
              title="Click to cycle theme color"
            />
            <div className="flex items-center">
              <span
                className="text-base sm:text-lg font-comfortaa font-bold tracking-tight relative pr-2"
                style={{ color: "var(--text-h)" }}
              >
                AdaptivConcept
                <span
                  style={{
                    position: "absolute",
                    fontSize: "8px",
                    top: "-2px",
                    right: "0",
                  }}
                >
                  ™
                </span>
              </span>
              <FLFontCarousel size="text-lg sm:text-xl" className="ml-1 w-auto min-h-0" />
            </div>
          </Link>

          {/* Mobile Toggle */}
          <button
            className="xl:hidden text-high p-2 transition-transform active:scale-95"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label="Toggle navigation menu"
          >
            {isMenuOpen ? <X size={26} /> : <Menu size={26} />}
          </button>

          {/* Navigation Links Container */}
          <div
            className={`
              ${isMenuOpen ? "grid" : "hidden"} 
              xl:flex grid-cols-1 sm:grid-cols-2 xl:flex-row items-start xl:items-center absolute xl:static top-full left-0 w-full xl:w-auto 
              transition-all duration-500
              xl:bg-transparent backdrop-blur-3xl xl:backdrop-blur-none 
              p-4 sm:p-6 xl:p-0 gap-4 sm:gap-6 xl:gap-5 2xl:gap-7 border-b xl:border-none border-theme
              no-scrollbar max-h-[calc(100dvh-5rem)] overflow-y-auto overflow-x-hidden xl:max-h-none xl:overflow-visible z-50
            `}
            style={{
              backgroundColor:
                isMenuOpen && typeof window !== "undefined" && window.innerWidth < 1280
                  ? themeColor.washType === "light"
                    ? "rgba(245, 245, 247, 1)"
                    : "rgba(10, 10, 10, 0.98)"
                  : "transparent",
            }}
          >
            {/* Main Links */}
            <ul className="flex flex-col items-stretch xl:flex-row xl:items-center gap-3 sm:gap-4 xl:gap-4 2xl:gap-6 m-0 p-0 min-w-0 w-full xl:w-auto list-none">
              {[
                { path: "/", label: "Home", icon: Home },
                { path: "/projects", label: "Project Board", icon: FolderKanban },
                { path: "/blog", label: "Blog", icon: Newspaper },
                { path: "/contact", label: "Contact", icon: Mail },
              ].map((link, index) => (
                <React.Fragment key={link.path}>
                  <li className="shrink-0">
                    <Link
                      to={link.path}
                      onClick={() => setIsMenuOpen(false)}
                      className={`flex items-center gap-2 text-sm font-medium transition-all hover:text-high whitespace-nowrap ${
                        isActive(link.path) ? "font-bold underline decoration-2 underline-offset-8" : ""
                      }`}
                      style={{
                        color: isActive(link.path) ? "var(--text-h)" : "var(--text)",
                        textDecorationColor: isActive(link.path) ? themeColor.value : undefined,
                      }}
                    >
                      {isMenuOpen ? (
                        <div className="flex items-center gap-4 w-full">
                          <link.icon size={22} />
                          <span className="text-base font-semibold">{link.label}</span>
                        </div>
                      ) : (
                        <>
                          <link.icon size={17} />
                          <span>{link.label}</span>
                        </>
                      )}
                    </Link>
                  </li>
                  {index < 3 && (
                    isMenuOpen ? (
                      <div className="w-full h-px bg-white/10 my-0.5" />
                    ) : (
                      <span className="my-auto opacity-25 hidden xl:block" aria-hidden="true">|</span>
                    )
                  )}
                </React.Fragment>
              ))}
            </ul>

            {/* Desktop Divider between links and buttons */}
            {!isMenuOpen && <span className="my-auto opacity-25 hidden xl:block" aria-hidden="true">|</span>}

            {/* Actions (Resume, Hire Me & UI Settings) */}
            <div className="flex flex-col items-stretch xl:flex-row xl:items-center gap-2.5 w-full min-w-0 xl:w-auto shrink-0">
              <Link
                to="/resume"
                onClick={() => setIsMenuOpen(false)}
                className={`px-3.5 py-2 rounded-xl border-2 font-medium btn-adaptive-hover transition-all flex items-center gap-2 w-full xl:w-auto justify-center border-adaptiv-orange/60 bg-adaptiv-orange/15 hover:border-adaptiv-orange hover:bg-adaptiv-orange/25 shadow-md whitespace-nowrap text-sm ${
                  isActive("/resume") ? "font-bold border-adaptiv-orange bg-adaptiv-orange/25" : ""
                }`}
                style={{
                  color: "var(--text-h)",
                }}
              >
                <span className="p-1 rounded-lg bg-adaptiv-orange/20 text-adaptiv-orange flex items-center justify-center">
                  <FileUser size={18} />
                </span>
                <span>Résumé</span>
              </Link>

              <motion.div
                animate={{
                  scale: [1, 1.03, 1],
                  filter: [
                    `drop-shadow(0 0 0px ${themeColor.value}00)`,
                    `drop-shadow(0 0 10px ${themeColor.value}55)`,
                    `drop-shadow(0 0 0px ${themeColor.value}00)`,
                  ],
                }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                className="w-full xl:w-auto flex justify-center shrink-0"
              >
                <Link
                  to="/contact"
                  className="px-4 py-2 rounded-xl xl:rounded-2xl font-black btn-adaptive-hover transition-all cta-shimmer speech-bubble-cta w-full xl:w-auto flex items-center justify-center whitespace-nowrap"
                  onClick={() => setIsMenuOpen(false)}
                  style={{
                    gap: 8,
                    backgroundColor: themeColor.value,
                    color:
                      themeColor.onColor ||
                      (themeColor.washType === "light" ? "#111111" : "#fff"),
                    fontSize: "0.95rem",
                    "--cta-color": themeColor.value,
                    position: "relative",
                  }}
                >
                  <div className="shimmer-layer"></div>
                  <span className="relative z-10">Hire Me</span>
                  <Handshake size={20} className="relative z-10" />
                </Link>
              </motion.div>
            </div>
          </div>
        </div>

        {/* Hanging UI Settings Button */}
        <UISettingsButton
          onClick={onOpenSettings}
          className="absolute top-full right-8 shadow-lg shadow-black/20"
        />
      </nav>
    </>
  );
};

export default Navbar;
