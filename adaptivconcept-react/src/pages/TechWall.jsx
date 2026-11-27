import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useTheme } from "../context/ThemeContext";
import { techApproachData } from "../data/tech-approach";
import { ArrowLeft, Rocket } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";

const TechWall = () => {
  const { themeColor, currentFont, activeFontFamily, activeFontScale } =
    useTheme();
  const navigate = useNavigate();
  const { hash } = useLocation();
  const [highlightedId, setHighlightedId] = useState("");

  useEffect(() => {
    const targetId = hash ? hash.replace(/^#/, "") : "";
    if (!targetId) return;

    const timer = setTimeout(() => {
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        setHighlightedId(targetId);
      }
    }, 150);

    const clearTimer = setTimeout(() => {
      setHighlightedId("");
    }, 3000);

    return () => {
      clearTimeout(timer);
      clearTimeout(clearTimer);
    };
  }, [hash]);

  return (
    <div
      className="min-h-screen pt-32 pb-20 px-6 rounded-[32px] md:rounded-[60px]"
      style={{ marginTop: "200px" }}
    >
      <div className="max-w-7xl mx-auto">
        <div className="relative mb-16 backdrop-blur-md border border-theme rounded-[32px] md:rounded-[48px] p-8 md:p-14 overflow-hidden glass-theme">
          {/* Ambient glow */}
          <div
            className="absolute -top-20 -left-20 w-[300px] h-[300px] rounded-full blur-[120px] opacity-15 pointer-events-none"
            style={{ backgroundColor: themeColor.value }}
          ></div>

          <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
            <div>
              <button
                onClick={() => navigate(-1)}
                className="group/back flex items-center gap-2 text-low hover:text-high mb-6 transition-all font-poppins px-4 py-2 rounded-full border border-theme hover:border-theme bg-white/[0.03] hover:bg-white/[0.08] backdrop-blur-sm"
              >
                <ArrowLeft
                  size={18}
                  className="group-hover/back:-translate-x-1 transition-transform"
                />
                <span className="text-sm font-medium">Back</span>
              </button>
              <h1
                className="text-4xl md:text-7xl font-bold tracking-tight text-high mb-4"
                style={{
                  fontFamily: activeFontFamily,
                  textShadow: "3px 3px 0px rgba(0,0,0,0.5)",
                  fontSize: `calc(3rem * ${activeFontScale})`,
                  lineHeight: "1.1",
                }}
              >
                Wall of <br />
                <span
                  style={{
                    color: themeColor.value,
                    WebkitTextStroke:
                      themeColor.washType === "coal"
                        ? "0.8px #ffffff"
                        : themeColor.washType === "light"
                          ? "0.8px #000000"
                          : "none",
                  }}
                >
                  Stacked-Tech🔥
                </span>
              </h1>
              <p className="text-xl text-low font-poppins max-w-2xl leading-relaxed">
                My unique takes and strategic successes with the technologies
                that power my development approach.
              </p>
            </div>
          </div>
        </div>

        {/* Tech Sections */}
        <div className="space-y-24">
          {Object.entries(techApproachData).map(([category, data], catIdx) => (
            <div key={category} className="space-y-10">
              <div className="flex items-center gap-6 mb-12">
                <div className="h-px flex-grow bg-white/10"></div>
                <div className="px-8 py-2.5 rounded-full bg-white/95 backdrop-blur-md shadow-2xl border border-white/20 transform -rotate-1">
                  <h2 className="text-[10px] md:text-xs font-black uppercase tracking-[0.4em] text-black">
                    {category}
                  </h2>
                </div>
                <div className="h-px flex-grow bg-white/10"></div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {data.items.map((tech, i) => {
                  const isHighlighted = highlightedId === tech.id;
                  return (
                  <motion.div
                    key={tech.name}
                    id={tech.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1 }}
                    className={`group relative backdrop-blur-3xl border rounded-[32px] p-8 hover:border-white/20 transition-all duration-500 glass-theme scroll-mt-32 ${
                      isHighlighted ? "ring-2 ring-offset-2 ring-offset-transparent" : "border-theme"
                    }`}
                    style={
                      isHighlighted
                        ? {
                            borderColor: themeColor.value,
                            boxShadow: `0 0 32px ${themeColor.value}44`,
                          }
                        : undefined
                    }
                  >
                    <div className="flex items-center gap-6 mb-8">
                      <div className="w-16 h-16 rounded-2xl bg-white /5 border border-white/5 flex items-center justify-center p-3 group-hover:scale-110 transition-transform duration-500">
                        <img
                          src={tech.icon}
                          alt={tech.name}
                          className="w-full h-full object-contain filter drop-shadow-lg"
                        />
                      </div>
                      <h3 className="text-2xl font-bold text-high tracking-tight">
                        {tech.name}
                      </h3>
                    </div>

                    <p className="text-low font-poppins leading-relaxed mb-6">
                      {tech.approach}
                    </p>

                    <div
                      className="w-full h-1 rounded-full opacity-30"
                      style={{ backgroundColor: themeColor.value }}
                    ></div>
                  </motion.div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Footer Call to Action */}
        <div className="mt-32 p-12 md:p-20 rounded-[40px] md:rounded-[60px] glass-theme border border-theme text-center relative overflow-hidden group">
          {/* Subtle glow effect */}
          <div
            className="absolute -top-40 -right-40 w-[400px] h-[400px] blur-[100px] rounded-full opacity-20"
            style={{ backgroundColor: themeColor.value }}
          ></div>

          <Rocket
            size={48}
            className="mx-auto mb-8 text-low opacity-20 group-hover:opacity-40 transition-colors"
          />
          <h2
            className="text-3xl md:text-5xl font-bold text-high mb-6"
            style={{
              textShadow: "3px 3px 0px " + themeColor.value,
              fontSize: `calc(2rem * ${activeFontScale})`,
            }}
          >
            Ready to{" "}
            <span
              className="text-adaptiv-orange"
              // style={{
              //   color: themeColor.value,
              //   fontFamily: activeFontFamily,
              //   lineHeight: "0.8",
              // }}
              style={{
                color: themeColor.value,
                fontFamily: activeFontFamily,
                lineHeight: "0.8",
                WebkitTextStroke:
                  themeColor.washType === "coal"
                    ? "0.4px #ffffff"
                    : themeColor.washType === "light"
                      ? "0.8px #000000"
                      : "none",
              }}
            >
              Build?
            </span>
          </h2>
          <p className="text-xl text-low font-poppins mb-12 max-w-2xl mx-auto">
            Let's leverage this stacked tech-base to engineer your next
            strategic advantage.
          </p>
          <button
            className="px-10 py-5 rounded-2xl text-white font-bold text-lg hover:scale-105 transition-all shadow-xl"
            style={{
              backgroundColor:
                themeColor.washType === "coal"
                  ? "#ffffff"
                  : themeColor.washType === "light"
                    ? "#000000"
                    : themeColor.value,
              color:
                themeColor.onColor ||
                (themeColor.washType === "coal"
                  ? "#000000"
                  : themeColor.washType === "light"
                    ? "#ffffff"
                    : "#ffffff"),
            }}
            onClick={() => navigate("/projects")}
          >
            Initiate Project
          </button>
        </div>
      </div>
    </div>
  );
};

export default TechWall;
