import React, { useCallback, useEffect, useRef, useState } from "react";
import { motion, useAnimationControls } from "framer-motion";

const personas = [
//   {
//     id: 1,
//     src: "/media/profile_images/" + encodeURIComponent("thabang_mp (2).jpg"),
//     label: "Professional Systems Developer",
//     description:
//       "Reliable systems delivery grounded in enterprise architecture, thoughtful engineering patterns, and maintainable implementation.",
//   },
  {
    id: 2,
    src: "/media/profile_images/" + encodeURIComponent("thabang_mp (4).jpg"),
    label: "The Strategy Vector",
    description:
      "I provide strategic views for digital transformation, translating organisational goals into clear technical direction.",
  },
  {
    id: 3,
    src: "/media/profile_images/" + encodeURIComponent("thabang_mp (5).jpg"),
    label: "Seasoned Developer",
    description:
      "I am a practical builder who sweats the details that make products resilient, usable, and ready for real teams.",
  },
//   {
//     id: 4,
//     src: "/media/profile_images/" + encodeURIComponent("thabang_mp (6).jpg"),
//     label: "The Tech Vector",
//     description:
//       "An experimental lens on open source, local AI tooling, and rapid paths from idea to working software.",
//   },
  {
    id: 5,
    src: "/media/profile_images/" + encodeURIComponent("thabang_mp (7).jpg"),
    label: "Cloud & Platform Builder",
    description:
      "I design dependable cloud foundations, CI/CD pipelines, and platform runtimes that keep delivery fast and safe.",
  },
  {
    id: 6,
    src: "/media/profile_images/" + encodeURIComponent("thabang_mp (10).jpg"),
    label: "Quality Assurer",
    description:
      "I am a root-cause finder that strips noisy problems down to the essentials and turns them into clean, lasting fixes.",
  },
  {
    id: 7,
    src: "/media/profile_images/" + encodeURIComponent("thabang_mp (11).jpg"),
    label: "AI Experimenter",
    description:
      "I explores local AI tooling and honest novelty, turning what is new into what is genuinely useful for the AI-Enabled Future.",
  },
  {
    id: 8,
    src: "/media/profile_images/" + encodeURIComponent("thabang_mp (12).jpg"),
    label: "Systems Integrator",
    description:
      "I am able to gridge ERP landscapes and modern products through careful APIs, migrations, and reversible architecture.",
  },
  {
    id: 9,
    src: "/media/profile_images/" + encodeURIComponent("thabang_mp (13).jpg"),
    label: "Team Multiplier",
    description:
      "I raise the whole team through clear patterns, readable code, and can provide mentoring everyone can safely build on.",
  },
  {
    id: 10,
    src: "/media/profile_images/" + encodeURIComponent("thabang_mp (16).jpg"),
    label: "Consulting Mind",
    description:
      "I hold the wider context: stakeholders, trade-offs, and the shortest path from roadmap to shipped outcome.",
  },
  {
    id: 11,
    src: "/media/profile_images/" + encodeURIComponent("thabang_mp (17).jpg"),
    label: "Craft-Focused Coder",
    description:
      "I write code the next person can trust: named intentions, typed modules, and tests that keep their promises.",
  },
  {
    id: 12,
    src: "/media/profile_images/" + encodeURIComponent("thabang_mp (18).jpg"),
    label: "Fearless Learner",
    description:
      "I am constantly picking up new tools and disciplines, and I adapt the promising ones into real day-to-day leverage.",
  },
];

const TOTAL = personas.length;

const getDeckMetrics = () => {
  const isMobile = window.innerWidth < 640;
  return {
    isMobile,
    horizontalStep: isMobile ? 6 : 10,
    verticalStep: isMobile ? 8 : 11,
  };
};

const getSlotTarget = (slot) => {
  const { horizontalStep, verticalStep, isMobile } = getDeckMetrics();
  const mid = (TOTAL - 1) / 2;
  return {
    x: Math.round(slot * horizontalStep),
    y: Math.round(slot * verticalStep),
    rotate: Math.round((slot - mid) * (isMobile ? -0.8 : -1)),
    scale: 1,
    zIndex: TOTAL - slot,
  };
};

const getHoverTarget = (slot) => {
  const target = getSlotTarget(slot);
  const { isMobile } = getDeckMetrics();
  return {
    ...target,
    x: target.x - (isMobile ? 26 : 44),
    y: target.y - (isMobile ? 26 : 18),
    rotate: target.rotate - (isMobile ? 14 : 16),
    scale: isMobile ? 1.08 : 1.05,
    zIndex: TOTAL + 5,
  };
};

const PersonaCard = ({
  persona,
  slot,
  deckActive,
  hasSelection,
  selected,
  isHovered,
  onHoverClaim,
  onHoverRelease,
  onSelect,
  onCycleComplete,
}) => {
  const controls = useAnimationControls();
  const buttonRef = useRef(null);
  const flightAbortRef = useRef(0);
  const hoverTimerRef = useRef(null);
  const isPivot = deckActive && slot === TOTAL - 1;

  useEffect(() => {
    return () => {
      if (hoverTimerRef.current) window.clearTimeout(hoverTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (selected) {
      const el = buttonRef.current;
      const rect = el?.getBoundingClientRect();
      if (!rect) return;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const targetHeight = vh * 0.7;
      const fit = Math.min(targetHeight / rect.height, (vw * 0.92) / rect.width);
      const vcx = vw / 2;
      const vcy = vh * 0.42;
      const dx = vcx - (rect.left + rect.width / 2);
      const dy = vcy - (rect.top + rect.height / 2);
      controls.start({
        x: dx,
        y: dy,
        rotate: 0,
        scale: fit,
        opacity: 1,
        zIndex: 100,
        transition: { type: "spring", stiffness: 210, damping: 20, mass: 1 },
      });
    } else if (deckActive && isHovered) {
      controls.start({
        ...getHoverTarget(slot),
        opacity: 1,
        transition: { type: "spring", stiffness: 220, damping: 16, mass: 0.8 },
      });
    } else if (deckActive || hasSelection) {
      const target = getSlotTarget(slot);
      controls.start({
        ...target,
        opacity: 1,
        transition: { type: "spring", stiffness: 180, damping: 22, mass: 0.9 },
      });
    } else {
      controls.start({
        x: 0,
        y: 0,
        rotate: 0,
        scale: 1,
        opacity: 1,
        zIndex: 20,
        transition: { duration: 0.25 },
      });
    }
  }, [deckActive, hasSelection, isHovered, selected, slot, controls]);

  useEffect(() => {
    if (!deckActive || selected || !isPivot) return undefined;
    const token = ++flightAbortRef.current;
    const target = getSlotTarget(slot);
    const sx = target.x;
    const sy = target.y;
    const tx = getSlotTarget(0).x;
    const ty = getSlotTarget(0).y;
    const { isMobile } = getDeckMetrics();

    const run = async () => {
      try {
        await controls.start([
          {
            x: sx,
            y: sy,
            rotate: target.rotate,
            scale: 1,
            zIndex: 1,
            transition: { duration: 0.01 },
          },
          {
            x: sx + (isMobile ? 18 : 24),
            y: sy + (isMobile ? 20 : 30),
            rotate: 10,
            scale: 1.14,
            zIndex: 2,
            transition: { duration: 0.4, ease: "easeOut" },
          },
          {
            x: sx - (isMobile ? 30 : 46),
            y: ty - (isMobile ? 42 : 70),
            rotate: 8,
            scale: 1.08,
            zIndex: 60,
            transition: { duration: 0.44, ease: "easeInOut" },
          },
          {
            x: tx - (isMobile ? 46 : 70),
            y: ty - (isMobile ? 64 : 118),
            rotate: -8,
            scale: 1.05,
            zIndex: 60,
            transition: { duration: 0.42, ease: "easeInOut" },
          },
          {
            x: tx,
            y: ty,
            rotate: getSlotTarget(0).rotate,
            scale: 1,
            zIndex: TOTAL,
            transition: { duration: 0.4, ease: "easeInOut" },
          },
        ]);
        if (flightAbortRef.current === token && !selected) {
          onCycleComplete();
        }
      } catch {
        /* aborted */
      }
    };

    run();
    return () => {
      flightAbortRef.current += 1;
    };
  }, [isPivot, deckActive, selected, slot, controls, onCycleComplete]);

  const handleHoverStart = () => {
    if (selected || isPivot || !deckActive) return;
    if (hoverTimerRef.current) window.clearTimeout(hoverTimerRef.current);
    hoverTimerRef.current = window.setTimeout(() => onHoverClaim(persona.id), 110);
  };

  const handleHoverEnd = () => {
    if (hoverTimerRef.current) window.clearTimeout(hoverTimerRef.current);
    onHoverRelease(persona.id);
  };

  const { horizontalStep } = getDeckMetrics();

  return (
    <motion.button
      ref={buttonRef}
      type="button"
      data-persona-id={persona.id}
      data-profile-persona-card
      aria-label={`Show ${persona.label}`}
      animate={controls}
      onClick={(event) => {
        event.stopPropagation();
        onSelect(persona.id);
      }}
      onHoverStart={handleHoverStart}
      onHoverEnd={handleHoverEnd}
      className="absolute w-44 h-56 xl:w-52 xl:h-64 rounded-2xl border-2 border-white bg-white p-2 pb-8 shadow-[0_18px_35px_rgba(0,0,0,0.48)] cursor-pointer touch-manipulation pointer-events-auto focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
      style={{
        top: "clamp(6rem, 9vw, 7.5rem)",
        right: `calc(5.25rem + ${(TOTAL - 1) * horizontalStep}px)`,
      }}
    >
      <img
        src={persona.src}
        alt={persona.label}
        className={`absolute inset-0 w-full h-full object-cover rounded-xl p-2 transition duration-300 ${
          selected ? "pb-[47%]" : ""
        }`}
      />
      {selected ? (
        <span className="absolute inset-x-3 bottom-3 flex flex-col justify-between text-left text-neutral-800">
          <span>
            <span className="block text-[9px] font-black uppercase tracking-[0.1em] sm:text-[10px]">
              {persona.label}
            </span>
            <span className="mt-2 block text-[8px] leading-relaxed sm:text-[9px]">
              {persona.description}
            </span>
          </span>
        </span>
      ) : null}
    </motion.button>
  );
};

const ProfilePersonasHero = () => {
  const [deckOrder, setDeckOrder] = useState(() =>
    personas.map((persona) => persona.id),
  );
  const [selectedPersonaId, setSelectedPersonaId] = useState(null);
  const [hoveredPersonaId, setHoveredPersonaId] = useState(null);
  const rootRef = useRef(null);

  useEffect(() => {
    const handleClickAway = (event) => {
      const hero = rootRef.current?.parentElement;
      const clickedPersona = event.target.closest("[data-profile-persona-card]");
      if (hero?.contains(event.target) && !clickedPersona) {
        setSelectedPersonaId(null);
      }
    };
    window.addEventListener("click", handleClickAway);
    return () => window.removeEventListener("click", handleClickAway);
  }, []);

  const deckActive = selectedPersonaId === null;

  const handleSelect = (id) => {
    if (selectedPersonaId !== id) {
      setDeckOrder((order) => {
        const remaining = order.filter(
          (personaId) => personaId !== id && personaId !== selectedPersonaId,
        );
        return [
          id,
          ...remaining,
          ...(selectedPersonaId === null ? [] : [selectedPersonaId]),
        ];
      });
    }
    setSelectedPersonaId((current) => (current === id ? null : id));
    setHoveredPersonaId(null);
  };

  const handleHoverClaim = (id) => {
    setHoveredPersonaId(id);
  };

  const handleHoverRelease = (id) => {
    setHoveredPersonaId((current) => (current === id ? null : current));
  };

  const handleCycleComplete = useCallback(() => {
    setDeckOrder((order) => [order[TOTAL - 1], ...order.slice(0, TOTAL - 1)]);
  }, []);

  const visibleOrder = selectedPersonaId === null
    ? deckOrder
    : deckOrder.filter((id) => id !== selectedPersonaId);

  return (
    <div ref={rootRef} className="hidden lg:block absolute inset-0 z-20 pointer-events-none" aria-label="Profile personas">
      {personas.map((persona) => {
        const slot = visibleOrder.indexOf(persona.id);
        return (
          <PersonaCard
            key={persona.id}
            persona={persona}
            slot={slot}
            deckActive={deckActive}
            hasSelection={selectedPersonaId !== null}
            selected={selectedPersonaId === persona.id}
            isHovered={hoveredPersonaId === persona.id}
            onHoverClaim={handleHoverClaim}
            onHoverRelease={handleHoverRelease}
            onSelect={handleSelect}
            onCycleComplete={handleCycleComplete}
          />
        );
      })}
    </div>
  );
};

export const ProfilePersonasReel = ({ className = "" }) => {
  const [selectedId, setSelectedId] = useState(null);
  const selectedPersona = personas.find((p) => p.id === selectedId) || null;

  return (
    <div className={`w-full ${className}`} aria-label="Profile personas reel">
      <div className="flex items-center gap-3 overflow-x-auto snap-x snap-mandatory no-scrollbar py-2 px-1">
        {[...personas].reverse().map((persona, index) => {
          const isSelected = selectedId === persona.id;
          return (
            <button
              key={persona.id}
              type="button"
              onClick={() => setSelectedId(isSelected ? null : persona.id)}
              className={`relative shrink-0 snap-start w-28 h-36 sm:w-32 sm:h-40 rounded-2xl border-2 bg-white p-1.5 pb-6 shadow-xl transition-transform duration-300 text-left ${
                isSelected
                  ? "border-adaptiv-orange scale-105"
                  : "border-white hover:scale-105"
              }`}
              style={{
                transform: isSelected
                  ? undefined
                  : `rotate(${index % 2 === 0 ? -1.5 : 1.5}deg)`,
              }}
              aria-label={`Inspect ${persona.label}`}
            >
              <img
                src={persona.src}
                alt={persona.label}
                className="w-full h-full object-cover rounded-xl"
                loading="lazy"
              />
              <span className="absolute inset-x-1.5 bottom-1.5 text-[8px] font-black uppercase tracking-wider text-neutral-800 truncate block text-center">
                {persona.label}
              </span>
            </button>
          );
        })}
      </div>
      {selectedPersona && (
        <div className="mt-2 p-3 rounded-xl bg-black/70 border border-white/15 text-white text-xs leading-relaxed backdrop-blur-md">
          <span className="font-bold uppercase tracking-wider text-adaptiv-orange block mb-0.5 text-[10px]">
            {selectedPersona.label}
          </span>
          {selectedPersona.description}
        </div>
      )}
    </div>
  );
};

export default ProfilePersonasHero;