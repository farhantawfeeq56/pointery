// `pointery/react`: the UI for any React app (Vite, React Router, Next Pages
// Router, ...). Nothing here imports Next. Pass your router's navigate
// function as the `navigate` prop; without it, `go` does a full page load.
export { PointeryUI as Pointery, pulse } from "./PointeryUI.js";
export { resolveQuery, resolveCombo, retrieveCandidates, buildGuide, buildPlan, splitClauses, getSuggestions, matchPin } from "./resolver.js";
export type { RetrieveOptions } from "./resolver.js";
export { validateContext, validateConfig } from "./validate.js";
export type {
  PointeryProps, PointeryTiming, PointeryRouteOverride,
  PointeryResult,
  PointeryContext,
  PointeryCandidates,
  PointeryEntry,
  PointeryPin,
  PointeryFlow,
  PointerySpot,
  PointeryGuide,
  PointeryGuideStep,
  PointeryPlan,
  PointeryPlanStep,
  PointeryAction,
  PointeryTheme,
  PointeryPosition,
  PointeryAnimation,
  PointeryLabels,
} from "./types.js";
