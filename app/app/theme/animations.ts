export const animation = {
    fadeInUp: {
      from: { opacity: 0, translateY: 30 },
      animate: { opacity: 1, translateY: 0 },
      transition: { type: "timing", duration: 400 },
    },
    fadeInDown: {
      from: { opacity: 0, translateY: -30 },
      animate: { opacity: 1, translateY: 0 },
      transition: { type: "timing", duration: 400 },
    },
    pop: {
      from: { scale: 0.8, opacity: 0 },
      animate: { scale: 1, opacity: 1 },
      transition: { type: "spring", damping: 12, stiffness: 150 },
    },
    slideIn: {
      from: { translateX: 80, opacity: 0 },
      animate: { translateX: 0, opacity: 1 },
      transition: { type: "spring", damping: 15 },
    },
  };
  