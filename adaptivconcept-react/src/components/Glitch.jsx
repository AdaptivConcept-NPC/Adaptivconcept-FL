import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createGlitch, supportsHtmlInCanvas } from "../utils/glitchEngine";

const emptySubscribe = () => () => {};

export function Glitch({ children, className, style, ...options }) {
  const sourceRef = useRef(null);
  const contentRef = useRef(null);
  const outputRef = useRef(null);
  const instanceRef = useRef(null);
  const [initialOptions] = useState(options);
  const [failed, setFailed] = useState(false);
  const [canvasReady, setCanvasReady] = useState(false);

  const supported = useSyncExternalStore(
    emptySubscribe,
    supportsHtmlInCanvas,
    () => false,
  );
  const native = supported && !failed;

  useEffect(() => {
    const source = sourceRef.current;
    const content = contentRef.current;
    const output = outputRef.current;
    if (!source || !content || !output) return;
    instanceRef.current = createGlitch(
      { source, content, output },
      {
        ...initialOptions,
        onContentReady: (ready) => setCanvasReady(ready),
      },
    );
    if (native && !instanceRef.current) {
      const id = setTimeout(() => setFailed(true), 0);
      return () => {
        clearTimeout(id);
        instanceRef.current?.destroy();
        instanceRef.current = null;
      };
    }
    return () => {
      instanceRef.current?.destroy();
      instanceRef.current = null;
    };
  }, [initialOptions, native]);

  useEffect(() => {
    instanceRef.current?.setOptions(options);
  });

  const showCanvas = native && canvasReady;

  return (
    <div className={className} style={{ position: "relative", ...style }}>
      <canvas
        ref={sourceRef}
        layoutsubtree="true"
        suppressHydrationWarning
        style={
          native
            ? { position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }
            : { display: "none" }
        }
      >
        {native ? (
          <div
            ref={contentRef}
            style={{
              position: "relative",
              width: "100%",
              height: "100%",
              overflow: "visible",
            }}
          >
            {children}
          </div>
        ) : null}
      </canvas>
      {/* Keep DOM text visible whenever WebGL canvas capture has not produced pixels */}
      <div
        ref={!native ? contentRef : undefined}
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          opacity: showCanvas ? 0 : 1,
          transition: "opacity 0.2s ease",
        }}
      >
        {children}
      </div>
      <canvas
        ref={outputRef}
        aria-hidden
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          pointerEvents: "none",
          display: showCanvas ? "block" : "none",
        }}
      />
    </div>
  );
}

export default Glitch;
