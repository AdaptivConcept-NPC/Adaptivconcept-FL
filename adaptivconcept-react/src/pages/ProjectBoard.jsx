import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Rocket,
  Terminal,
  Cpu,
  ChevronRight,
  Sparkles,
  Zap,
  Calendar,
  Hash,
  Link2,
  Send,
  FileText,
  PlusCircle,
  HandCoins,
  Gamepad2,
  ExternalLink,
  User,
  Phone,
  Mail,
  X,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from "lucide-react";
import BrandIcon from "../components/BrandIcon";
import { useTheme } from "../context/ThemeContext";
import { Link } from "react-router-dom";
import projectsDataLocal from "../data/projects.json";
import { getProjects } from "../utils/dataStore";
import { getProjectImage } from "../utils/projectMedia";
import { submitToNetlify } from "../utils/form";

const INITIAL_COLLAB_FORM = {
  name: "",
  contact: "",
  email: "",
  concept: "",
  referenceLinks: "",
  stackTags: "",
  targetDate: "",
  "bot-field": "",
};

const ProjectBoard = () => {
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [projectsData, setProjectsData] = useState(projectsDataLocal);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [collabForm, setCollabForm] = useState(INITIAL_COLLAB_FORM);
  const [collabStatus, setCollabStatus] = useState("idle"); // idle | submitting | success | error
  const [collabError, setCollabError] = useState("");
  const {
    themeColor,
    activeFontFamily,
    isOverkillEnabled,
    setIsOverkillEnabled,
  } = useTheme();

  useEffect(() => {
    getProjects().then(setProjectsData);
  }, []);

  useEffect(() => {
    if (!isFormOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setIsFormOpen(false);
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isFormOpen]);

  const handleCollabChange = (e) => {
    const { name, value } = e.target;
    setCollabForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleCollaborateSubmit = async (e) => {
    e.preventDefault();
    setCollabStatus("submitting");
    setCollabError("");

    const subject = collabForm.stackTags.trim()
      ? `Collaboration Request (${collabForm.stackTags.trim()})`
      : `Collaboration Request from ${collabForm.name.trim() || "Visitor"}`;

    try {
      await submitToNetlify("contact", {
        name: collabForm.name,
        contact: collabForm.contact,
        email: collabForm.email,
        subject,
        message: collabForm.concept,
        referenceLinks: collabForm.referenceLinks,
        stackTags: collabForm.stackTags,
        targetDate: collabForm.targetDate,
        "bot-field": collabForm["bot-field"],
        source: "/projects (Collaborate Modal)",
      });
      setCollabStatus("success");
      setCollabForm(INITIAL_COLLAB_FORM);
      setTimeout(() => setCollabStatus("idle"), 5000);
    } catch (err) {
      setCollabStatus("error");
      setCollabError(err?.message || "Failed to send collaboration request.");
    }
  };

  const categories = [
    "All",
    "Automation",
    "Game Dev",
    "Frontend",
    "Backend",
    "Fullstack",
    "AdaptivConcept™",
  ];

  const filteredProjects = projectsData.filter((project) => {
    const matchesCategory =
      activeCategory === "All" || project.category === activeCategory;
    const matchesSearch =
      project.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      project.tags.some((t) =>
        t.toLowerCase().includes(searchQuery.toLowerCase()),
      );
    return matchesCategory && matchesSearch;
  });

  const labCards = [
    {
      id: "pyswissshef",
      title: "PySwissShef Lab",
      description:
        "Interactive Python & Shell catalogue hosted on StackBlitz. Test automation recipes instantly.",
      logo: "/media/pyswissshef_logo.png",
      icon: <Rocket size={24} />,
      status: "Script Automation Lab",
      statusColor: "yellow-500",
      glowColor: "bg-yellow-500/10",
      hoverGradient: "linear-gradient(135deg, rgba(234, 179, 8, 0.15) 0%, transparent 60%)",
      themeColor: "yellow-500",
      path: "/labs/pyswissshef",
      shadowColor: "shadow-yellow-500/20",
      logoBg: "rgba(234, 179, 8, 0.2)",
      logoColor: "#eab308",
      badgeBg: "rgba(234, 179, 8, 0.2)",
      badgeColor: "#eab308",
      badgeBorder: "rgba(234, 179, 8, 0.3)",
      hoverBorderClass: "hover:border-yellow-500/30",
      brands: [
        "python",
        "javascript",
        "vite",
        "fastapi",
        "django",
        "stackblitz",
        "replit",
        "github",
      ],
    },
    {
      id: "aicodex",
      title: "Spirit Bird AICodex Lab",
      description:
        "Advanced agentic orchestration and real-time reasoning portal. Powered by local OllamaOpt and BYOK cloud keys.",
      logo: "/media/spirit_bird_aicodex_half.png",
      icon: <Cpu size={24} />,
      status: "Agentic A.I. Lab",
      statusColor: "adaptiv-orange",
      glowColor: "bg-[#f97316]/10",
      hoverGradient: "linear-gradient(135deg, rgba(249, 115, 22, 0.15) 0%, transparent 60%)",
      themeColor: "adaptiv-orange",
      path: "/labs/aicodex",
      shadowColor: "shadow-[#f97316]/20",
      logoBg: "rgba(249, 115, 22, 0.2)",
      logoColor: "#f97316",
      badgeBg: "rgba(249, 115, 22, 0.2)",
      badgeColor: "#f97316",
      badgeBorder: "rgba(249, 115, 22, 0.3)",
      hoverBorderClass: "hover:border-[#f97316]/30",
      brands: [
        "react",
        "groq",
        "langgraph",
        "gemini",
        "openrouter",
        "ollama",
        "fastapi",
        "typescript",
        "apiapp",
        "github",
      ],
    },
    {
      id: "prismfintech",
      title: "PrismFinTech ERP Lab",
      description:
        "Fully fledged ERP Financial System offering Ledger, PoS, Executive Account Management and APIs.",
      logo: "/media/Prism-ERP-Logo_Heritage.png",
      icon: <HandCoins size={24} />,
      status: "Finance / Sales ERP",
      statusColor: "green-500",
      glowColor: "bg-green-500/10",
      hoverGradient: "linear-gradient(135deg, rgba(60, 249, 22, 0.15) 0%, transparent 60%)",
      themeColor: "green-500",
      path: "/labs/prismfintech",
      shadowColor: "shadow-green-500/20",
      logoBg: "rgba(45, 249, 22, 0.2)",
      logoColor: "#16f938",
      badgeBg: "rgba(41, 249, 22, 0.2)",
      badgeColor: "#16f916",
      badgeBorder: "rgba(22, 249, 41, 0.3)",
      hoverBorderClass: "hover:border-green-500/30",
      brands: [
        "react",
        "fastapi",
        "typescript",
        "apiapp",
        "github",
      ],
    },
    {
      id: "devarcade",
      title: "Dev Arcade",
      description:
        "Browser-based engineering games for thinkers, artists, and problem-solvers: Flexbox, Logic Grid, Color Harmony, Pattern IQ, and Graph Flow.",
      icon: <Gamepad2 size={24} />,
      status: "Interactive Arcade",
      statusColor: "cyan-400",
      glowColor: "bg-cyan-500/10",
      hoverGradient: "linear-gradient(135deg, rgba(0, 242, 255, 0.15) 0%, transparent 60%)",
      themeColor: "cyan-400",
      path: "/arcade",
      ctaLabel: "Enter Arcade",
      shadowColor: "shadow-cyan-500/20",
      logoBg: "rgba(0, 242, 255, 0.2)",
      logoColor: "#00f2ff",
      badgeBg: "rgba(0, 242, 255, 0.18)",
      badgeColor: "#22d3ee",
      badgeBorder: "rgba(0, 242, 255, 0.35)",
      hoverBorderClass: "hover:border-cyan-400/30",
      brands: [
        "react",
        "javascript",
        "vite",
        "github",
      ],
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="container mx-auto px-6 py-10 md:py-20 min-h-screen rounded-[32px] md:rounded-[60px] glass-theme"
      style={{ marginTop: "200px", opacity: 1 }}
    >
      <div className="text-center mb-16">
        <h1 className="text-3xl sm:text-4xl md:text-6xl font-comfortaa font-bold text-high mb-6">
          Project{" "}
          <span
            className="text-adaptiv-orange"
            style={{
              fontFamily: activeFontFamily,
              textShadow: "3px 3px 0px rgba(0,0,0,0.5)",
              // fontSize: `calc(3rem * ${activeFontScale})`,
              lineHeight: "1.1",
            }}
          >
            Board
          </span>
        </h1>
        <p className="text-lg md:text-xl text-low font-poppins max-w-2xl mx-auto">
          A segmented showcase of technical explorations, business solutions,
          and research.
        </p>
      </div>

      {/* Dev Labs Section */}
      <div className="max-w-7xl mx-auto mb-20">
        <div className="flex items-center justify-between mb-8 px-2">
          <div>
            <h2 className="text-3xl font-comfortaa font-bold text-high flex items-center gap-3">
              <Terminal className="text-adaptiv-orange" /> Dev{" "}
              <span className="text-adaptiv-orange">Labs</span>
            </h2>
            <p className="text-low text-sm mt-2">
              Interactive environments and experimental portals.
            </p>
          </div>
          <Link
            to="/tech-wall"
            className="text-xs font-bold hover:underline tracking-widest uppercase flex items-center gap-2"
            style={{ color: "var(--heading-color)" }}
          >
            View Stack <ChevronRight size={14} />
          </Link>
        </div>

        <div className="relative group/labs px-2">
          <motion.div className="flex gap-6 overflow-x-auto px-8 pt-4 pb-8 snap-x no-scrollbar cursor-grab active:cursor-grabbing">
            {labCards.map((lab) => (
              <motion.div
                key={lab.id}
                whileHover={{ y: -8 }}
                className="min-w-[300px] md:min-w-[400px] snap-start"
              >
                <div className={`glass-theme rounded-[32px] p-8 h-full border border-white/5 relative overflow-hidden group transition-all duration-500 ${lab.hoverBorderClass} flex flex-col`}>
                  {/* Hover Gradient Overlay */}
                  <div 
                    className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"
                    style={{ background: lab.hoverGradient }}
                  />
                  
                  <div
                    className={`absolute top-0 right-0 w-32 h-32 ${lab.glowColor} blur-3xl rounded-full -mr-10 -mt-10`}
                  />

                  <div className="relative z-10 flex flex-col h-full">
                    <div className="flex items-center justify-between mb-6">
                      <div 
                        className="w-16 h-16 rounded-2xl flex items-center justify-center transition-transform duration-500 group-hover:scale-110 shadow-lg overflow-hidden"
                        style={{ 
                          backgroundColor: lab.logoBg,
                          color: lab.logoColor
                        }}
                      >
                        {lab.logo ? (
                          <img src={lab.logo} alt={lab.title} className="w-full h-full object-cover" />
                        ) : (
                          lab.icon
                        )}
                      </div>
                      <span
                        className="px-3 py-1 rounded-full text-[10px] font-black tracking-tighter uppercase border transition-all duration-300"
                        style={{
                          backgroundColor: lab.badgeBg,
                          color: lab.badgeColor,
                          borderColor: lab.badgeBorder
                        }}
                      >
                        {lab.status}
                      </span>
                    </div>

                    <h3 className="text-2xl font-bold text-high mb-2">
                      {lab.title}
                    </h3>
                    <p className="text-low text-sm leading-relaxed mb-6">
                      {lab.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-3 mb-8">
                      {lab.brands.map((brand) => (
                        <BrandIcon key={brand} name={brand} size={18} />
                      ))}
                    </div>

                    <Link
                      to={lab.path}
                      className={`flex items-center justify-center gap-2 w-full py-3 mt-auto rounded-xl font-bold btn-adaptive-hover transition-all shadow-lg ${lab.shadowColor}`}
                      style={{
                        backgroundColor: "var(--theme-color)",
                        color: "var(--on-theme-text, #ffffff)",
                      }}
                    >
                      {lab.ctaLabel || "Enter Lab"} <ChevronRight size={18} />
                    </Link>
                  </div>
                </div>
              </motion.div>
            ))}

            {/* Collaborate Lab Card */}
            <motion.div
              whileHover={{ y: -8 }}
              className="min-w-[300px] md:min-w-[400px] snap-start"
            >
              <div className="glass-theme rounded-[32px] p-8 h-full border border-white/5 relative overflow-hidden group transition-all duration-500 hover:border-adaptiv-orange/30 flex flex-col">
                <div 
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"
                  style={{ background: "linear-gradient(135deg, rgba(255, 145, 0, 0.1) 0%, transparent 60%)" }}
                />
                <div className="absolute top-0 right-0 w-32 h-32 bg-adaptiv-orange/5 blur-3xl rounded-full -mr-10 -mt-10" />

                <div className="relative z-10 flex flex-col h-full">
                  <div className="flex items-center justify-between mb-6">
                    <div className="w-16 h-16 rounded-2xl bg-adaptiv-orange/20 text-adaptiv-orange shadow-inner flex items-center justify-center">
                      <PlusCircle size={24} />
                    </div>
                    <span className="px-3 py-1 rounded-full bg-white/5 text-low text-[10px] font-black tracking-tighter uppercase border border-white/10">
                      Open Mission
                    </span>
                  </div>

                  <h3 className="text-2xl font-bold text-high mb-2">
                    Collaborate
                  </h3>
                  <p className="text-low text-sm leading-relaxed mb-6 flex-grow">
                    Have an architectural challenge or a high-octane idea? Let&apos;s
                    engineer it together.
                  </p>

                  <button
                    type="button"
                    onClick={() => {
                      setCollabError("");
                      if (collabStatus !== "submitting") setCollabStatus("idle");
                      setIsFormOpen(true);
                    }}
                    className="flex items-center justify-center gap-2 w-full py-4 mt-auto rounded-xl border border-theme bg-white/5 text-high font-bold hover:border-adaptiv-orange/40 btn-adaptive-hover transition-all group/btn"
                  >
                    Define Project <ChevronRight size={18} className="group-hover/btn:translate-x-1 transition-transform" />
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="max-w-5xl mx-auto mb-10">
        <div className="glass-theme rounded-[24px] md:rounded-[32px] p-3 md:p-4 flex flex-col lg:flex-row lg:items-start gap-4 md:gap-6 shadow-2xl">
          <div className="w-full lg:flex-grow flex flex-col gap-3">
            <div className="w-full relative group">
              <Search
                className="absolute left-5 top-1/2 -translate-y-1/2 text-low group-focus-within:text-adaptiv-orange transition-colors"
                size={20}
              />
              <input
                type="text"
                className="w-full border border-theme text-high pl-14 pr-6 py-4 rounded-2xl focus:outline-none focus:border-adaptiv-orange/40 transition-all font-poppins placeholder:text-low/60"
                placeholder="Search by tech stack or name..."
                style={{ backgroundColor: "var(--input-bg)" }}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                    activeCategory === cat
                      ? "shadow-lg shadow-adaptiv-orange/20"
                      : "glass-theme text-low hover:text-high transition-all"
                  }`}
                  style={
                    activeCategory === cat
                      ? {
                          backgroundColor: "var(--theme-color)",
                          color: "var(--on-theme-text, #ffffff)",
                        }
                      : {}
                  }
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Overkill Toggle */}
          <div className="flex justify-end lg:justify-start lg:pl-4 lg:border-l lg:border-theme/20 lg:min-h-[88px] lg:items-start ml-auto">
            <button
              onClick={() => setIsOverkillEnabled(!isOverkillEnabled)}
              className={`p-2.5 rounded-xl flex items-center gap-2 transition-all ${
                isOverkillEnabled
                  ? "bg-purple-500/20 text-purple-400 border border-purple-500/30"
                  : "glass-theme text-low hover:text-high"
              }`}
              title={
                isOverkillEnabled
                  ? "Experimental Fonts Active (Heavy)"
                  : "Load Experimental Fonts (17MB+)"
              }
            >
              {isOverkillEnabled ? <Sparkles size={18} /> : <Zap size={18} />}
              <span className="text-xs font-bold hidden sm:inline">
                {isOverkillEnabled ? "Experimental Active" : "Load XP Fonts"}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        <AnimatePresence mode="popLayout">
          {filteredProjects.map((project) => (
            <motion.div
              layout
              key={project.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.3 }}
            >
              <div className="group glass-theme glass-theme-hover rounded-2xl p-6 md:p-8 flex flex-col h-full transition-all">
                <div className="mb-6 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="text-adaptiv-orange">
                      {project.category === "Game Dev" && <Rocket size={20} />}
                      {project.category === "Automation" && (
                        <Terminal size={20} />
                      )}
                      {project.category === "Fullstack" && <Cpu size={20} />}
                    </div>
                    <span className="text-xs uppercase font-bold tracking-[0.2em] text-low">
                      {project.category}
                    </span>
                  </div>
                  {project.isHero && (
                    <span className={`px-3 py-1 rounded-full bg-adaptiv-orange text-[10px] font-black tracking-tighter ${themeColor.washType === "coal" ? "text-black" : "text-white"}`}>
                      FEATURED
                    </span>
                  )}
                </div>

                <h3
                  className={`text-2xl font-comfortaa font-bold text-high mb-3 transition-colors ${themeColor.washType === "coal" ? "group-hover:text-white" : themeColor.washType === "light" ? "group-hover:text-black" : "group-hover:text-adaptiv-orange"}`}
                >
                  {project.title}
                </h3>
                <p className="text-low text-sm leading-relaxed mb-8 flex-grow">
                  {project.description}
                </p>

                <div className="mb-6 overflow-hidden rounded-2xl border border-theme bg-black/10 aspect-[16/9]">
                  <img
                    src={getProjectImage(project)}
                    alt={`${project.title} preview`}
                    className="h-full w-full object-cover object-center"
                    loading="lazy"
                  />
                </div>

                <div className="flex flex-wrap gap-2 mb-8">
                  {project.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-3 py-1 rounded-lg bg-white/5 border border-theme text-[11px] text-low font-medium"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="flex gap-3">
                  <Link
                    to={`/projects/${project.id}`}
                    className="flex-grow py-3.5 rounded-xl border border-theme text-high font-bold flex items-center justify-center gap-2 btn-adaptive-hover transition-all"
                    style={{
                      backgroundColor: "var(--theme-color)",
                      color: "var(--on-theme-text, #ffffff)",
                      borderColor: "transparent",
                    }}
                  >
                    Deep Dive <ChevronRight size={16} />
                  </Link>
                  {project.liveUrl && project.liveUrl !== "#" && (
                    project.liveUrl.startsWith("/") ? (
                      <Link
                        to={project.liveUrl}
                        className="px-4 py-3.5 rounded-xl border border-theme bg-white/5 text-high font-bold flex items-center justify-center gap-1.5 btn-adaptive-hover transition-all"
                        title="Open Live"
                        aria-label={`Open ${project.title}`}
                      >
                        <ExternalLink size={16} />
                      </Link>
                    ) : (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-3.5 rounded-xl border border-theme bg-white/5 text-high font-bold flex items-center justify-center gap-1.5 btn-adaptive-hover transition-all"
                        title="Live Demo"
                        aria-label={`Open ${project.title} live demo`}
                      >
                        <ExternalLink size={16} />
                      </a>
                    )
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {isFormOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-md overflow-y-auto"
                onClick={() => setIsFormOpen(false)}
                role="dialog"
                aria-modal="true"
                aria-labelledby="collaborate-modal-title"
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 20 }}
                  transition={{ duration: 0.25 }}
                  onClick={(e) => e.stopPropagation()}
                  className="glass-card rounded-[32px] md:rounded-[48px] p-6 sm:p-10 w-full max-w-2xl relative overflow-hidden border border-theme shadow-2xl my-auto"
                >
                  <div
                    className="absolute bottom-0 left-0 w-64 h-64 bg-adaptiv-orange/10 blur-[100px] -ml-32 -mb-32 pointer-events-none"
                  />
                  <div
                    className="absolute top-0 right-0 w-48 h-48 blur-[90px] -mr-20 -mt-20 pointer-events-none"
                    style={{ backgroundColor: `${themeColor.value}22` }}
                  />

                  <div className="relative z-10">
                    <div className="flex items-start justify-between gap-4 mb-6">
                      <div>
                        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass-theme text-[10px] font-black uppercase tracking-[0.25em] border border-theme mb-3">
                          <span className="w-2 h-2 rounded-full bg-adaptiv-orange animate-pulse" />
                          Open Mission
                        </span>
                        <h2
                          id="collaborate-modal-title"
                          className="text-2xl sm:text-4xl font-comfortaa font-bold tracking-tight"
                          style={{ color: "var(--text-h)" }}
                        >
                          Define Your{" "}
                          <span
                            style={{
                              color:
                                themeColor.washType === "coal"
                                  ? "#ffffff"
                                  : themeColor.washType === "light"
                                    ? "#111111"
                                    : themeColor.value,
                            }}
                          >
                            Collaboration
                          </span>
                        </h2>
                        <p className="text-low text-sm mt-1 font-poppins">
                          Share your contact details and project blueprint — sent directly to Thabang.
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => setIsFormOpen(false)}
                        aria-label="Close collaboration modal"
                        className="p-2.5 rounded-2xl border border-theme bg-white/5 text-low hover:text-high transition-colors shrink-0"
                      >
                        <X size={20} />
                      </button>
                    </div>

                    <form onSubmit={handleCollaborateSubmit} className="space-y-5">
                      <input
                        type="text"
                        name="bot-field"
                        value={collabForm["bot-field"]}
                        onChange={handleCollabChange}
                        tabIndex={-1}
                        autoComplete="off"
                        className="hidden"
                        aria-hidden="true"
                      />

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div className="space-y-2">
                          <label
                            htmlFor="collab-name"
                            className="text-[10px] font-black text-high uppercase tracking-[0.2em] ml-2 block"
                          >
                            Names
                          </label>
                          <div className="relative">
                            <User
                              className="absolute left-4 top-1/2 -translate-y-1/2 text-low/60 pointer-events-none"
                              size={16}
                            />
                            <input
                              id="collab-name"
                              type="text"
                              name="name"
                              autoComplete="name"
                              value={collabForm.name}
                              onChange={handleCollabChange}
                              required
                              placeholder="Full Name / Organization"
                              className="w-full bg-white/5 border border-theme rounded-2xl pl-11 pr-4 py-3.5 text-sm text-high placeholder:text-low/60 focus:border-adaptiv-orange/50 transition-all outline-none font-poppins"
                              style={{ backgroundColor: "var(--input-bg)" }}
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <label
                            htmlFor="collab-contact"
                            className="text-[10px] font-black text-high uppercase tracking-[0.2em] ml-2 block"
                          >
                            Contact Number / Handle
                          </label>
                          <div className="relative">
                            <Phone
                              className="absolute left-4 top-1/2 -translate-y-1/2 text-low/60 pointer-events-none"
                              size={16}
                            />
                            <input
                              id="collab-contact"
                              type="tel"
                              name="contact"
                              autoComplete="tel"
                              value={collabForm.contact}
                              onChange={handleCollabChange}
                              required
                              placeholder="+27 82 000 0000 / WhatsApp"
                              className="w-full bg-white/5 border border-theme rounded-2xl pl-11 pr-4 py-3.5 text-sm text-high placeholder:text-low/60 focus:border-adaptiv-orange/50 transition-all outline-none font-poppins"
                              style={{ backgroundColor: "var(--input-bg)" }}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div className="space-y-2">
                          <label
                            htmlFor="collab-email"
                            className="text-[10px] font-black text-high uppercase tracking-[0.2em] ml-2 block"
                          >
                            Email Address
                          </label>
                          <div className="relative">
                            <Mail
                              className="absolute left-4 top-1/2 -translate-y-1/2 text-low/60 pointer-events-none"
                              size={16}
                            />
                            <input
                              id="collab-email"
                              type="email"
                              name="email"
                              autoComplete="email"
                              value={collabForm.email}
                              onChange={handleCollabChange}
                              required
                              placeholder="email@example.com"
                              className="w-full bg-white/5 border border-theme rounded-2xl pl-11 pr-4 py-3.5 text-sm text-high placeholder:text-low/60 focus:border-adaptiv-orange/50 transition-all outline-none font-poppins"
                              style={{ backgroundColor: "var(--input-bg)" }}
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <label
                            htmlFor="collab-date"
                            className="text-[10px] font-black text-high uppercase tracking-[0.2em] ml-2 block"
                          >
                            Target Date
                          </label>
                          <div className="relative">
                            <Calendar
                              className="absolute left-4 top-1/2 -translate-y-1/2 text-low/60 pointer-events-none"
                              size={16}
                            />
                            <input
                              id="collab-date"
                              type="date"
                              name="targetDate"
                              value={collabForm.targetDate}
                              onChange={handleCollabChange}
                              className="w-full bg-white/5 border border-theme rounded-2xl pl-11 pr-4 py-3.5 text-sm text-high focus:border-adaptiv-orange/50 transition-all outline-none font-poppins"
                              style={{ backgroundColor: "var(--input-bg)" }}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div className="space-y-2">
                          <label
                            htmlFor="collab-tags"
                            className="text-[10px] font-black text-high uppercase tracking-[0.2em] ml-2 block"
                          >
                            Stack Tags
                          </label>
                          <div className="relative">
                            <Hash
                              className="absolute left-4 top-1/2 -translate-y-1/2 text-low/60 pointer-events-none"
                              size={16}
                            />
                            <input
                              id="collab-tags"
                              type="text"
                              name="stackTags"
                              value={collabForm.stackTags}
                              onChange={handleCollabChange}
                              placeholder="React, FastAPI, LLM..."
                              className="w-full bg-white/5 border border-theme rounded-2xl pl-11 pr-4 py-3.5 text-sm text-high placeholder:text-low/60 focus:border-adaptiv-orange/50 transition-all outline-none font-poppins"
                              style={{ backgroundColor: "var(--input-bg)" }}
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <label
                            htmlFor="collab-links"
                            className="text-[10px] font-black text-high uppercase tracking-[0.2em] ml-2 block"
                          >
                            Reference Links
                          </label>
                          <div className="relative">
                            <Link2
                              className="absolute left-4 top-1/2 -translate-y-1/2 text-low/60 pointer-events-none"
                              size={16}
                            />
                            <input
                              id="collab-links"
                              type="url"
                              name="referenceLinks"
                              value={collabForm.referenceLinks}
                              onChange={handleCollabChange}
                              placeholder="https://github.com/..."
                              className="w-full bg-white/5 border border-theme rounded-2xl pl-11 pr-4 py-3.5 text-sm text-high placeholder:text-low/60 focus:border-adaptiv-orange/50 transition-all outline-none font-poppins"
                              style={{ backgroundColor: "var(--input-bg)" }}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label
                          htmlFor="collab-concept"
                          className="text-[10px] font-black text-high uppercase tracking-[0.2em] ml-2 block"
                        >
                          Core Concept / Idea
                        </label>
                        <div className="relative">
                          <FileText
                            className="absolute left-4 top-4 text-low/60 pointer-events-none"
                            size={16}
                          />
                          <textarea
                            id="collab-concept"
                            name="concept"
                            value={collabForm.concept}
                            onChange={handleCollabChange}
                            required
                            rows="4"
                            placeholder="Describe the architectural challenge, goals, and deliverables..."
                            className="w-full bg-white/5 border border-theme rounded-2xl pl-11 pr-4 py-3.5 text-sm text-high placeholder:text-low/60 focus:border-adaptiv-orange/50 transition-all outline-none resize-none font-poppins"
                            style={{ backgroundColor: "var(--input-bg)" }}
                          />
                        </div>
                      </div>

                      {collabStatus === "success" && (
                        <p className="flex items-center gap-2 text-sm font-semibold text-green-400">
                          <CheckCircle2 size={16} /> Request sent to Thabang! I&apos;ll follow up shortly.
                        </p>
                      )}
                      {collabStatus === "error" && (
                        <p className="flex items-center gap-2 text-sm font-semibold text-red-400">
                          <AlertCircle size={16} /> {collabError}
                        </p>
                      )}

                      <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-2">
                        <button
                          type="button"
                          onClick={() => setIsFormOpen(false)}
                          className="w-full sm:w-auto px-6 py-3.5 rounded-2xl border border-theme bg-white/5 text-low hover:text-high font-bold text-sm transition-all"
                        >
                          Cancel
                        </button>
                        <motion.button
                          type="submit"
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          disabled={collabStatus === "submitting"}
                          className="w-full sm:w-auto px-8 py-3.5 rounded-2xl font-black text-sm flex items-center justify-center gap-2.5 min-w-[200px] transition-all disabled:opacity-60"
                          style={{
                            backgroundColor: themeColor.value,
                            color:
                              themeColor.onColor ||
                              (themeColor.washType === "light" ? "#111111" : "#ffffff"),
                            boxShadow: `0 16px 32px -10px ${themeColor.value}66`,
                          }}
                        >
                          {collabStatus === "submitting" ? (
                            <>
                              Deploying... <Loader2 size={18} className="animate-spin" />
                            </>
                          ) : collabStatus === "success" ? (
                            <>
                              Request Sent <CheckCircle2 size={18} />
                            </>
                          ) : (
                            <>
                              Deploy Request <Send size={18} />
                            </>
                          )}
                        </motion.button>
                      </div>
                    </form>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </motion.div>
  );
};

export default ProjectBoard;
