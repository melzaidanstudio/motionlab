import React from "react";
import { AbsoluteFill } from "remotion";
import { RichText } from "./Emoji";
import { Face, Look, Mood } from "./Face";
import { Header, StatusBar, Wallpaper } from "./Phone";
import type { Member } from "./timeline";
import { C, DISPLAY } from "./tokens";

/**
 * Sampul 1080x1350: wajah reaksi besar + judul di atas, potongan layar chat miring di bawah.
 * `children` = gelembung-gelembung statis (TextBubble di dalam Row) yang paling menggoda.
 */
export const ChatCover: React.FC<{
  look: Look;
  mood: Mood;
  headline: string;
  groupTitle: string;
  groupStatus: string;
  members: Member[];
  children: React.ReactNode;
}> = ({ look, mood, headline, groupTitle, groupStatus, members, children }) => (
  <AbsoluteFill style={{ background: C.canvas, overflow: "hidden" }}>
    <div style={{ position: "absolute", left: -300, top: 300, width: 1700, height: 1400, background: "radial-gradient(closest-side, rgba(255,106,61,0.35), rgba(255,106,61,0))" }} />
    <div style={{ position: "absolute", left: 500, top: -300, width: 900, height: 800, background: "radial-gradient(closest-side, rgba(139,79,216,0.35), rgba(139,79,216,0))" }} />
    {/* potongan HP, sedikit miring */}
    <div
      style={{
        position: "absolute",
        left: 70,
        top: 400,
        width: 940,
        height: 1100,
        background: C.bezel,
        borderRadius: 90,
        padding: 14,
        transform: "rotate(-3deg)",
        boxShadow: "0 40px 90px rgba(0,0,0,0.55)",
      }}
    >
      <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 78, overflow: "hidden" }}>
        <Wallpaper />
        <div style={{ position: "absolute", left: 0, right: 0, top: 0 }}>
          <StatusBar time="21.47" />
          <Header title={groupTitle} rename={0} status={groupStatus} statusHot members={members} f={0} />
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 200 }}>{children}</div>
      </div>
    </div>
    {/* wajah dan judul */}
    <div style={{ position: "absolute", left: 50, top: 60, width: 300, height: 300, borderRadius: 70, overflow: "hidden", boxShadow: `0 0 0 9px ${C.accent}, 0 24px 50px rgba(0,0,0,0.5)`, transform: "rotate(-4deg)" }}>
      <Face look={look} mood={mood} f={0} size={300} round={false} />
    </div>
    <div style={{ position: "absolute", left: 390, right: 40, top: 50, height: 320, display: "flex", alignItems: "center" }}>
      <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 92, lineHeight: 1.0, letterSpacing: -2, color: C.captionInk, textShadow: "0 6px 0 rgba(0,0,0,0.35)" }}>
        <RichText text={headline} hot={C.captionHot} />
      </div>
    </div>
  </AbsoluteFill>
);
