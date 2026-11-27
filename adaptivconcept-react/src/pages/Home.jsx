import React, { useRef, useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import {
  Terminal,
  Cpu,
  Rocket,
  ChevronRight,
  ExternalLink,
  FolderGit2,
  BarChart3,
  BrainCircuit,
  ShieldCheck,
  GitBranch,
} from "lucide-react";
import { SiReact, SiGithub } from "react-icons/si";
import { FaMicrosoft } from "react-icons/fa";
import { TbApi } from "react-icons/tb";
import { useTheme } from "../context/ThemeContext";
import projectsDataLocal from "../data/projects.json";
import { getProjects } from "../utils/dataStore";
import { getProjectImage } from "../utils/projectMedia";
import { submitToNetlify } from "../utils/form";
import FLFontCarousel from "../components/FLFontCarousel";
import HighlightCarousel from "../components/HighlightCarousel";
import ProfilePersonasHero, { ProfilePersonasReel } from "../components/ProfilePersonasHero";
// import VideoIntroPreview from "../components/VideoIntroPreview";
import Glitch from "../components/Glitch";
// import { ChevronDown } from "lucide-react";

const ParallaxSection = React.forwardRef(({ children, index, total }, forwardedRef) => {
  const container = useRef(null);
  const setRefs = (node) => {
    container.current = node;
    if (typeof forwardedRef === "function") forwardedRef(node);
    else if (forwardedRef) forwardedRef.current = node;
  };

  // Track scroll progress of this section relative to the viewport
  // offset: ["start start", "end start"] means progress goes from 0 to 1
  // while the section's start is at the top of the viewport until its end hits the top.
  const { scrollYProgress } = useScroll({
    target: container,
    offset: ["start start", "end start"],
  });

  // Scale and Opacity transform:
  // - As the section hits the top (0), it is at 1.0 scale.
  // - As the NEXT section covers it (moving towards 1.0 progress), it shrinks to 0.8 and fades.
  // The very last section doesn't need to shrink (index === total - 1).
  const scale = useTransform(
    scrollYProgress,
    [0, 1],
    [1, index === total - 1 ? 1 : 0.8],
  );
  const opacity = useTransform(
    scrollYProgress,
    [0, 1],
    [1, index === total - 1 ? 1 : 0.6],
  );

  return (
    <div
      ref={setRefs}
      className="relative min-h-screen"
      style={{ zIndex: index + 10 }}
    >
      <div className="sticky top-0 min-h-screen w-full overflow-hidden flex items-center justify-center">
        <motion.div
          style={{
            scale,
            opacity,
          }}
          className="w-full h-full flex items-center justify-center pt-16"
        >
          {children}
        </motion.div>
      </div>
    </div>
  );
});

const heroTickerItems = [
  { label: "Systems Development", SvgIcon: Terminal },
  { label: "Business Analysis", SvgIcon: BarChart3 },
  { label: "AI & Data Intelligence Workflows", SvgIcon: BrainCircuit },
  { label: "Frontend Web UI/UX", SvgIcon: SiReact },
  { label: "Secure Backend Business Logic", SvgIcon: ShieldCheck },
  { label: "API Design", SvgIcon: TbApi },
  { label: "CI/CD DevOps", SvgIcon: GitBranch },
  { label: "Microsoft 365 & Power Platform", SvgIcon: FaMicrosoft },
  { label: "Github Project Management", SvgIcon: SiGithub },
];

const Home = () => {
  const {
    themeColor,
    activeFontFamily,
    activeFontScale,
    isGlitchEnabled,
    glitchIntensity,
    glitchRotation,
  } = useTheme();

  const isHighContrast =
    themeColor.washType === "coal" || themeColor.washType === "light";
  const contrastColor = themeColor.washType === "coal" ? "white" : "black";
  const accentColor = isHighContrast ? contrastColor : themeColor.value;
  const navigate = useNavigate();
  const contactRef = useRef(null);
  const heroRef = useRef(null);
  const introRef = useRef(null);
  const hasLeftIntroRef = useRef(false);
  const [projectsData, setProjectsData] = useState(projectsDataLocal);
  const [personaResetKey, setPersonaResetKey] = useState(0);
  const [isTyping, setIsTyping] = useState(false);
  const [typedLength, setTypedLength] = useState(0);
  const typingRef = useRef(null);
  const typingStartedRef = useRef(false);
  const introText =
    "I engineer high-performance automated intelligence pipelines, interactive workflows & digital ecosystems. I can help you convert complex legacy code & infrastructure into automated future-states.";

  useEffect(() => {
    getProjects().then(setProjectsData);
  }, []);

  useEffect(() => {
    const scrollContainer = document.querySelector(".App");

    const resetPersonasAfterIntro = () => {
      const hasLeftIntro = introRef.current?.getBoundingClientRect().bottom <= 0;

      if (hasLeftIntro && !hasLeftIntroRef.current) {
        hasLeftIntroRef.current = true;
        setPersonaResetKey((previous) => previous + 1);
      } else if (!hasLeftIntro) {
        hasLeftIntroRef.current = false;
      }
    };

    scrollContainer?.addEventListener("scroll", resetPersonasAfterIntro, {
      passive: true,
    });
    resetPersonasAfterIntro();

    return () => scrollContainer?.removeEventListener("scroll", resetPersonasAfterIntro);
  }, []);

  // Typing animation effect
  useEffect(() => {
    const paragraph = typingRef.current;
    if (!paragraph) return;

    const startTyping = () => {
      if (typingStartedRef.current) return;
      typingStartedRef.current = true;
      setIsTyping(true);
      const text = introText;
      const delay = 14; // ms per character
      let i = 0;
      const interval = setInterval(() => {
        if (i < text.length) {
          setTypedLength((prev) => prev + 1);
          i++;
        } else {
          clearInterval(interval);
          setIsTyping(false);
          setTypedLength(text.length);
        }
      }, delay);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          startTyping();
          observer.disconnect();
        }
      },
      { root: document.querySelector(".App") }
    );
    observer.observe(paragraph);

    const isVisibleNow = () => {
      const rect = paragraph.getBoundingClientRect();
      const root = document.querySelector(".App");
      const top = root ? root.getBoundingClientRect().top : 0;
      const bottom = root ? root.getBoundingClientRect().bottom : window.innerHeight;
      return rect.top < bottom && rect.bottom > top;
    };

    if (isVisibleNow()) startTyping();

    const fallback = setTimeout(() => {
      if (!typingStartedRef.current) startTyping();
    }, 3000);

    return () => {
      observer.disconnect();
      clearTimeout(fallback);
    };
  }, []);

  const scrollToContact = () => {
    contactRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const scrollToHero = () => {
    heroRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  // Form State
  const [formState, setFormState] = useState({
    name: "",
    email: "",
    message: "",
  });
  const [status, setStatus] = useState("idle"); // idle, submitting, success, error

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormState((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setStatus("submitting");

    submitToNetlify("contact", formState)
      .then(() => {
        setStatus("success");
        setFormState({ name: "", email: "", message: "" });
        setTimeout(() => setStatus("idle"), 5000);
      })
      .catch((error) => {
        console.error(error);
        setStatus("error");
      });
  };

  const heroProjects = projectsData.filter((p) => p.isHero);
  const sectionsCount = 3;

  const heroPhraseStyle = {
    fontFamily: activeFontFamily,
    color: "var(--text-on-dark)",
    textShadow: "var(--heading-shadow)",
    fontSize: `${activeFontScale}em`,
    lineHeight: 1,
  };

  const heroPhrase = (
    <span className="inline-block pl-6 sm:pl-8">
      <span
        className="italic transition-all duration-500 inline-block"
        style={heroPhraseStyle}
      >
        Systems <br />Developer
      </span>
      <br />
      <span className="relative inline-block">
        <span
          aria-hidden="true"
          className="absolute -top-1 -left-6 sm:-left-8 text-[0.72em] leading-none"
          style={{
            color: "var(--theme-color)",
            fontFamily: activeFontFamily,
            textShadow: "var(--heading-shadow)",
          }}
        >
          &amp;
        </span>
        <span
          className="italic transition-all duration-500 inline-block"
          style={{ ...heroPhraseStyle, marginLeft: "-6px" }}
        >
          Design <br />Engineer
        </span>
      </span>
    </span>
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="w-full relative bg-transparent"
    >
      {/* Background Overlay to ensure contrast over the video/wallpaper */}
      <div
        className="fixed inset-0 transition-colors duration-1000 -z-10 pointer-events-none"
        style={{ backgroundColor: `rgba(var(--theme-color-rgb), 0.05)` }}
      ></div>

      {/* spacer / Intro Section */}
      <div
        ref={introRef}
        className="main-hero min-h-[calc(100vh-max(5vh,2.25rem))] flex flex-col justify-center px-6 sm:px-10 md:px-16 pt-24 pb-12 relative overflow-hidden"
      >
        <ProfilePersonasHero key={personaResetKey} />

        <div className="relative z-10 w-full max-w-7xl mx-auto flex flex-col items-start gap-6">
          <div className="w-full lg:max-w-[66%] flex flex-col items-start">
            <h1
              className="text-4xl sm:text-5xl md:text-6xl font-comfortaa font-bold mb-6 tracking-tight leading-tight mt-0"
              style={{ color: "var(--text-on-dark)" }}
            >
              <span className="terminal-cursor" aria-hidden="true"><span>F</span><span className="term-cursor-block" /></span>reelance<FLFontCarousel size="text-4xl sm:text-5xl md:text-6xl" className="inline-flex align-middle leading-none mx-1" />{" "}<br />

              {isGlitchEnabled ? (
                <span
                  className="relative inline-block -ml-6 sm:-ml-8 mt-2"
                  aria-label="Systems Developer and Design Engineer"
                >
                  <Glitch
                    intensity={glitchIntensity}
                    rotation={glitchRotation}
                    interval={2.4}
                    duration={0.33}
                    slices={18}
                    shift={18}
                    rgbShift={3}
                    blocks={0.3}
                    noise={0.22}
                  >
                    {heroPhrase}
                  </Glitch>
                </span>
              ) : (
                <span className="relative inline-block -ml-6 sm:-ml-8 mt-2">
                  {heroPhrase}
                </span>
              )}
            </h1>
            <p
              ref={typingRef}
              className="text-base sm:text-lg md:text-xl font-poppins mb-7 max-w-2xl leading-relaxed min-h-[4.5rem]"
              style={{
                color: "var(--text-on-dark)",
                textShadow: "0 2px 14px rgba(0, 0, 0, 0.9)",
              }}
            >
              {introText.slice(0, typedLength)}
              <span
                className="ml-1 inline-block w-[3px] h-[1.15em] align-middle rounded-[1px]"
                style={{
                  backgroundColor: "var(--theme-color)",
                  boxShadow: "0 0 8px var(--theme-color-glow, rgba(255,102,0,0.6))",
                  animation: "blink 1s step-end infinite",
                }}
                aria-hidden="true"
              />
            </p>

            {/* Scroll Action */}
            <motion.button
              type="button"
              onClick={scrollToHero}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.8 }}
              className="inline-flex items-center gap-3.5 group cursor-pointer z-20 px-4 py-2.5 rounded-2xl bg-black/45 hover:bg-black/65 backdrop-blur-sm border border-white/25 transition-all"
            >
              <div className="w-6 h-10 rounded-full border-2 border-white/60 flex justify-center p-1 group-hover:border-adaptiv-orange transition-colors">
                <motion.div
                  animate={{ y: [0, 10, 0] }}
                  transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                  className="w-1.5 h-1.5 rounded-full bg-adaptiv-orange shadow-[0_0_8px_#ff4d00]"
                />
              </div>
              <span className="text-[11px] font-black uppercase tracking-[0.3em] text-white group-hover:text-adaptiv-orange transition-colors">
                Enter Portfolio
              </span>
            </motion.button>

            {/* Horizontal scrolling persona reel on smaller screens */}
            <ProfilePersonasReel className="lg:hidden mt-6" />
          </div>
        </div>
      </div>

      {/* Scrolling expertise ticker strip — sits below hero and docks flush under Navbar on scroll */}
      <div
        className="sticky z-40 left-0 w-full pointer-events-none select-none"
        style={{ top: "var(--navbar-height, 68px)", color: contrastColor }}
      >
        <div className="expertise-ticker overflow-hidden w-full">
          <div className="expertise-ticker-track flex items-center whitespace-nowrap">
            {[...Array(2)].map((_, dup) => (
              <div key={dup} className="flex items-center shrink-0">
                {heroTickerItems.map((item, i) => {
                  const TickerSvgIcon = item.SvgIcon;
                  return (
                    <span key={`${dup}-${i}`} className="expertise-ticker-item">
                      <span className="expertise-ticker-label inline-flex items-center gap-2">
                        <TickerSvgIcon
                          size={18}
                          className="shrink-0"
                          aria-hidden="true"
                        />
                        <span>{item.label}</span>
                      </span>
                      <span className="expertise-ticker-sep">✦</span>
                    </span>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Section 1: Hero */}
      <div>
        <ParallaxSection index={0} total={sectionsCount}>
          <div className="container mx-auto px-6 py-10">
            <div
              className="max-w-5xl px-6 mx-auto text-center glass-theme rounded-[32px] md:rounded-[60px] p-6 md:p-16 relative"
              style={{ opacity: 1 }}
            >
              <motion.div
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2, duration: 0.8 }}
              >
                <div className="flex flex-col items-center justify-center gap-3">
                  <div className="inline-block p-4 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl mb-4 mx-auto">
                    <img
                      src="/media/my-profile-pic-linkedin.jpg"
                      alt="LinkedIn Profile Picture - Thabang Mposula"
                      className="w-28 h-28 md:w-36 md:h-36 rounded-full object-cover"
                    />
                  </div>
                  <span className="inline-flex flex-wrap items-center justify-center gap-2 px-6 py-2.5 rounded-full glass-theme text-high text-sm font-vietnam mb-2">
                    Hi, my name is <b>Thabang Mposula</b>, and I am a <b>Systems Developer</b> specializing in Full-Stack Web Design, Business Intelligence, Workflow Automation and Agentic AI.
                  </span>
                </div>


                <div className="w-full max-w-4xl flex items-center justify-center pb-2">
                  <HighlightCarousel />
                </div>

                <div className="flex flex-wrap justify-center gap-6">
                  <button
                    onClick={scrollToContact}
                    className="px-6 py-4 md:px-10 md:py-5 rounded-xl md:rounded-2xl text-white text-base md:text-lg font-bold hover:scale-105 hover:shadow-2xl btn-adaptive-hover transition-all flex items-center gap-3"
                    style={{
                      backgroundColor: themeColor.value,
                      boxShadow: `0 10px 30px -10px ${themeColor.value}4d`,
                      color: themeColor.onColor
                        ? themeColor.onColor
                        : isHighContrast
                          ? themeColor.washType === "light"
                            ? "#000000"
                            : "#ffffff"
                          : "#ffffff",
                    }}
                  >
                    Let's Talk <ChevronRight size={22} />
                  </button>
                  <button
                    onClick={() => navigate("/projects")}
                    className="px-6 py-4 md:px-10 md:py-5 rounded-xl md:rounded-2xl border-2 theme text-high text-base md:text-lg font-bold hover:scale-105 btn-adaptive-hover transition-all backdrop-blur-sm flex items-center gap-3"
                    style={{ borderColor: themeColor.value}}
                  >
                    My Projects <FolderGit2 size={22} />
                  </button>
                </div>
              </motion.div>
            </div>
          </div>
        </ParallaxSection>
      </div>

      {/* Section 2: Strategy & Contact Form */}
      <ParallaxSection index={1} total={sectionsCount}>
        <div id="contact" ref={contactRef} className="container mx-auto px-6 py-10">
          <div
            className="glass-theme rounded-[32px] md:rounded-[60px] p-6 md:py-16 md:ps-16 md:pe-8 relative overflow-hidden group"
            style={{ opacity: 1 }}
          >
            {/* Subtle glow effect */}
            <div className="absolute -top-24 -right-24 w-[500px] h-[500px] bg-adaptiv-orange/5 blur-[120px] rounded-full group-hover:bg-adaptiv-orange/10 transition-colors duration-1000"></div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
              <div>
                <h2
                  className="text-3xl sm:text-4xl md:text-6xl font-bold mb-8 leading-tight transition-all duration-500"
                  style={{
                    color: "var(--text-h)",
                    fontFamily: activeFontFamily,
                    textShadow: "var(--heading-shadow)",
                    fontSize: `calc(3rem * ${activeFontScale})`,
                    lineHeight: 1,
                  }}
                >
                  Design for <br />
                  <span
                    style={{
                      color: "var(--heading-color)",
                      textShadow: "var(--heading-shadow)",
                    }}
                  >
                    Transformation
                  </span>
                </h2>
                <p className="text-base md:text-lg text-mid font-poppins mb-12 leading-relaxed max-w-xl">
                  Leveraging deep expertise in public sector innovation and AI
                  research to help forward-thinking teams skip the prototype
                  phase and build production-ready systems.
                </p>

                <div className="space-y-8">
                  {[
                    {
                      icon: <Terminal size={28} />,
                      title: "Business Intelligence & LLM OPS",
                      desc: "Production-grade Graph, RAG and Agentic workflows for Management & Strategic Planning.",
                    },
                    {
                      icon: <Cpu size={28} />,
                      title: "Business Core Architecture",
                      desc: "Scalable React, ASP.NET, Laravel Web Applications & Cloud-First CI/CD Infrastructure.",
                    },
                    {
                      icon: <Rocket size={28} />,
                      title: "Crafted Visual Frontiers",
                      desc: "Building immersive WebGL and high-fidelity user experiences for your business platform.",
                    },
                  ].map((service, i) => (
                    <div key={i} className="flex gap-6 group/item">
                      <div
                        className="w-16 h-16 shrink-0 rounded-[22px] glass-theme glass-theme-hover flex items-center justify-center transition-all duration-500 shadow-inner"
                        style={{ color: accentColor }}
                      >
                        {service.icon}
                      </div>
                      <div>
                        <h6 className="text-xl md:text-2xl font-bold text-high mb-2 tracking-tight group-hover/item:text-adaptiv-orange transition-colors">
                          {service.title}
                        </h6>
                        <p className="text-low font-poppins">{service.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Premium Contact Form Replacement */}
              <div className="relative">
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  className="rounded-[32px] md:rounded-[48px] glass-theme p-6 md:p-10 relative group overflow-hidden"
                >
                  <div className="absolute -bottom-24 -left-24 w-[300px] h-[300px] bg-adaptiv-orange/5 blur-[80px] rounded-full group-hover:bg-adaptiv-orange/10 transition-all duration-1000"></div>

                  <div className="relative z-10">
                    <h3
                      className="text-2xl md:text-3xl font-comfortaa font-bold text-high mb-2"
                      style={{
                        fontFamily: activeFontFamily,
                        textShadow: "var(--heading-shadow)",
                        fontSize: "calc(2.4rem)",
                        lineHeight: 1,
                      }}
                    >
                      Initiate{" "}
                      <span
                        style={{
                          color: "var(--heading-color)",
                          textShadow: "var(--heading-shadow)",
                        }}
                      >
                        Collaboration
                      </span>
                    </h3>
                    <p className="text-low text-sm font-poppins mb-8">
                      Ready to engineer the future? Drop a brief below.
                    </p>

                    <form
                      name="contact"
                      method="POST"
                      data-netlify="true"
                      data-netlify-honeypot="bot-field"
                      className="space-y-5"
                      onSubmit={handleSubmit}
                    >
                      <input type="hidden" name="form-name" value="contact" />
                      <p className="hidden">
                        <label>
                          Don't fill this out if you're human:{" "}
                          <input name="bot-field" />
                        </label>
                      </p>

                      <div className="space-y-2">
                        <label htmlFor="home-contact-name" className="text-[10px] font-bold text-high uppercase tracking-[0.2em] ml-2">
                          Identification
                        </label>
                        <input
                          id="home-contact-name"
                          type="text"
                          name="name"
                          autoComplete="name"
                          value={formState.name}
                          onChange={handleInputChange}
                          required
                          placeholder="Professional Name"
                          className="w-full border border-theme rounded-2xl px-6 py-4 text-high placeholder:text-low/60 focus:border-adaptiv-orange/50 transition-all outline-none font-poppins"
                          style={{ backgroundColor: "var(--input-bg)" }}
                        />
                      </div>

                      <div className="space-y-2">
                        <label htmlFor="home-contact-email" className="text-[10px] font-bold text-high uppercase tracking-[0.2em] ml-2">
                          Communication Channel
                        </label>
                        <input
                          id="home-contact-email"
                          type="email"
                          name="email"
                          autoComplete="email"
                          value={formState.email}
                          onChange={handleInputChange}
                          required
                          placeholder="email@organization.com"
                          className="w-full border border-theme rounded-2xl px-6 py-4 text-high placeholder:text-low/60 focus:border-adaptiv-orange/50 transition-all outline-none font-poppins"
                          style={{ backgroundColor: "var(--input-bg)" }}
                        />
                      </div>

                      <div className="space-y-2">
                        <label htmlFor="home-contact-message" className="text-[10px] font-bold text-high uppercase tracking-[0.2em] ml-2">
                          Mission Parameters
                        </label>
                        <textarea
                          id="home-contact-message"
                          name="message"
                          value={formState.message}
                          onChange={handleInputChange}
                          required
                          rows="4"
                          placeholder="Describe the architectural challenge..."
                          className="w-full border border-theme rounded-2xl px-6 py-4 text-high placeholder:text-low/60 focus:border-adaptiv-orange/50 transition-all outline-none font-poppins resize-none"
                          style={{ backgroundColor: "var(--input-bg)" }}
                        ></textarea>
                      </div>

                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        disabled={status === "submitting"}
                        className={`w-full py-4 md:py-5 rounded-xl md:rounded-2xl font-bold text-lg hover:shadow-2xl hover:shadow-adaptiv-orange/30 btn-adaptive-hover transition-all flex items-center justify-center gap-3 mt-4 ${status === "submitting"
                          ? "opacity-70 cursor-not-allowed"
                          : ""
                          }`}
                        style={{
                          backgroundColor: themeColor.value,
                          color: themeColor.onColor
                            ? themeColor.onColor
                            : isHighContrast
                              ? themeColor.washType === "light"
                                ? "#000000"
                                : "#ffffff"
                              : "#ffffff",
                        }}
                      >
                        {status === "idle" && (
                          <>
                            Deploy Brief <Rocket size={20} />
                          </>
                        )}
                        {status === "submitting" && "Transmitting..."}
                        {status === "success" && "Transmission Successful!"}
                        {status === "error" && "Link Fault. Retrying..."}
                      </motion.button>

                      {status === "success" && (
                        <motion.p
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="text-adaptiv-orange text-center font-bold text-sm mt-4"
                        >
                          Protocol accepted. I'll get back to you shortly.
                        </motion.p>
                      )}
                    </form>
                  </div>
                </motion.div>
              </div>
            </div>
          </div>
        </div>
      </ParallaxSection>

      {/* Section 3: Github Projects Grid */}
      <ParallaxSection ref={heroRef} index={2} total={sectionsCount}>
        <div className="py-10">
          <div
            className="container mx-auto px-6 rounded-[32px] md:rounded-[60px] p-6 md:px-10 md:py-20 relative glass-theme"
            style={{ opacity: 1 }}
          >
            <div className="flex flex-col md:flex-row justify-between items-end gap-10 mb-16">
              <div className="max-w-3xl">
                <h3 className="text-3xl sm:text-4xl md:text-6xl font-comfortaa font-bold text-high mb-6">
                  <div
                    className={isHighContrast ? "" : "text-adaptiv-orange"}
                    style={{
                      fontFamily: activeFontFamily,
                      textShadow: "var(--heading-shadow)",
                      fontSize: `calc(3rem * ${activeFontScale})`,
                      lineHeight: 1,
                      color: isHighContrast ? contrastColor : undefined,
                    }}
                  >
                    Github
                  </div>{" "}
                  Masterpieces
                </h3>
                <p className="text-lg md:text-2xl text-mid font-comfortaa">
                  Selected engineering feats and design systems.
                </p>
              </div>
              <button
                onClick={() => navigate("/projects")}
                className="px-6 py-4 rounded-xl font-bold hover:scale-105 hover:shadow-2xl btn-adaptive-hover transition-all flex items-center gap-3 shrink-0"
                style={{
                  backgroundColor: "var(--theme-color)",
                  color: "var(--on-theme-text, #ffffff)",
                  fontSize: "14px",
                }}
              >
                Explore Full Lab{" "}
                <ChevronRight
                  size={20}
                  className="group-hover:translate-x-1 transition-transform duration-300"
                />
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-10">
              {heroProjects.map((project) => (
                <motion.div
                  key={project.id}
                  whileHover={{ y: -5 }}
                  className="group glass-theme glass-theme-hover rounded-2xl p-6 md:p-8 flex flex-col h-full transition-all relative overflow-hidden"
                >
                  {/* Ambient glow */}
                  <div className="absolute top-0 right-0 w-32 h-32 bg-adaptiv-orange/5 blur-[60px] rounded-full -mr-10 -mt-10 group-hover:bg-adaptiv-orange/10 transition-colors" />

                  <div className="relative z-10 flex flex-col h-full">
                    {/* Header Row */}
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
                      <div className="flex gap-2">
                        {project.githubUrl && (
                          <a
                            href={project.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-low hover:text-adaptiv-orange transition-colors"
                            title="View Source"
                            aria-label={`${project.title} GitHub repository`}
                          >
                            <i className="bi bi-github text-lg"></i>
                          </a>
                        )}
                        {project.liveUrl && project.liveUrl !== "#" && (
                          project.liveUrl.startsWith("/") ? (
                            <Link
                              to={project.liveUrl}
                              className="text-low hover:text-adaptiv-orange transition-colors"
                              title="Live Demo"
                              aria-label={`${project.title} Live Demo`}
                            >
                              <ExternalLink size={18} />
                            </Link>
                          ) : (
                            <a
                              href={project.liveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-low hover:text-adaptiv-orange transition-colors"
                              title="Live Demo"
                              aria-label={`${project.title} Live Demo`}
                            >
                              <ExternalLink size={18} />
                            </a>
                          )
                        )}
                      </div>
                    </div>

                    {/* Title */}
                    <h4 className={`text-2xl font-comfortaa font-bold text-high mb-3 transition-colors ${themeColor.washType === "coal"
                      ? "group-hover:text-white"
                      : themeColor.washType === "light"
                        ? "group-hover:text-black"
                        : "group-hover:text-adaptiv-orange"
                      }`}>
                      {project.title}
                    </h4>

                    {project.subtitle && (
                      <p className="text-[10px] font-bold text-adaptiv-orange uppercase tracking-[0.2em] mb-4">
                        {project.subtitle}
                      </p>
                    )}

                    {/* Description */}
                    <p className="text-mid text-sm leading-relaxed mb-8 flex-grow line-clamp-3">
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

                    {/* Tags */}
                    <div className="flex flex-wrap gap-2 mb-8">
                      {project.tags.map((tag) => (
                        <span
                          key={tag}
                          className="px-3 py-1 rounded-lg bg-white/5 border border-theme text-[11px] text-high font-medium"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    {/* Button */}
                    <button
                      onClick={() => navigate(`/projects/${project.id}`)}
                      className="w-full py-3.5 rounded-xl border border-theme text-high font-bold flex items-center justify-center gap-2 btn-adaptive-hover transition-all"
                      style={{
                        backgroundColor: "var(--theme-color)",
                        color: "var(--on-theme-text, #ffffff)",
                        borderColor: "transparent",
                      }}
                    >
                      Case Study <ChevronRight size={16} />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </ParallaxSection>
    </motion.div>
  );
};

export default Home;
