export function extractText(blocks) {
  return (
    blocks
      ?.filter((b) => b.type === "paragraph")
      .map((b) =>
        b.children
          .filter((c) => c.type === "text" && c.text.trim())
          .map((c) => c.text)
          .join("")
      )
      .filter(Boolean)
      .join("\n\n") || ""
  );
}

export const EASE = [0.22, 1, 0.36, 1];

export const sectionFade = {
  hidden: { opacity: 0, y: 50 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } },
};

export const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } },
};

export const itemFade = {
  hidden: { opacity: 0, y: 28, scale: 0.97 },
  visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.5, ease: EASE } },
};

export const bannerSlide = {
  enter: (dir) => ({ x: dir > 0 ? 500 : -500, opacity: 0, scale: 0.96 }),
  center: { x: 0, opacity: 1, scale: 1 },
  exit: (dir) => ({ x: dir > 0 ? -500 : 500, opacity: 0, scale: 0.96 }),
};
