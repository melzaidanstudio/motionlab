import React from "react";
import { AbsoluteFill, Composition, Still, registerRoot } from "remotion";
import { CardPeek, RaniDimas, RANI_DIMAS_FRAMES } from "./stories/rani-dimas";
import { DEFAULT_THEME, Linen, Petals, ThemeProvider, makeTheme } from "./kit";

const ROSE = makeTheme("mawarDebu", "melati", "lembut");
const NAVY = makeTheme("navyEmas", "eukaliptus", "modern");

/** Sampul 4:5: tiga kartu berkipas dalam tiga tema (sage, dusty rose, navy) di atas linen. */
const Sampul: React.FC = () => {
  const cards: { t: typeof DEFAULT_THEME; x: number; y: number; r: number; s: number }[] = [
    { t: ROSE, x: 40, y: 250, r: -9, s: 0.56 },
    { t: NAVY, x: 520, y: 250, r: 9, s: 0.56 },
    { t: DEFAULT_THEME, x: 270, y: 150, r: 0, s: 0.62 },
  ];
  return (
    <ThemeProvider theme={DEFAULT_THEME}>
      <AbsoluteFill>
        <Linen scroll={0} frame={0} />
        <Petals frame={40} scroll={0} layer="back" count={10} />
        {cards.map(({ t, x, y, r, s }, i) => (
          <div key={i} style={{ position: "absolute", left: x, top: y, transform: `rotate(${r}deg) scale(${s})`, transformOrigin: "0 0" }}>
            <CardPeek theme={t} frame={236} />
          </div>
        ))}
        <Petals frame={70} scroll={0} layer="front" count={4} />
      </AbsoluteFill>
    </ThemeProvider>
  );
};

const Mawar: React.FC = () => <RaniDimas theme={ROSE} />;
const Navy: React.FC = () => <RaniDimas theme={NAVY} />;

const Root: React.FC = () => (
  <>
    <Composition id="Contoh" component={RaniDimas} durationInFrames={RANI_DIMAS_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="ContohMawar" component={Mawar} durationInFrames={RANI_DIMAS_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="ContohNavy" component={Navy} durationInFrames={RANI_DIMAS_FRAMES} fps={30} width={1080} height={1920} />
    <Still id="Sampul" component={Sampul} width={1080} height={1350} />
  </>
);

registerRoot(Root);
