import { loadFont } from "@remotion/google-fonts/Barlow";

// The look of on-screen text. Set from the creator's style profile: references/style-profile.md.
const font = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] });

export const FONT = {
  body: font.fontFamily,
  display: font.fontFamily,
};

export const COLOR = {
  ink: "#101A24",
  night: "#0A1118",
  paper: "#F4F1EA",
  ember: "#D9532C",
  gold: "#EDB23A",
  teal: "#23808F",
};

export const CAPTION = {
  size: 70,
  weight: 800,
  fill: "#FFFFFF",
  stroke: 9,
};
