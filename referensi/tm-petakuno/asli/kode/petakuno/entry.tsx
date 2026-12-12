import React from "react";
import { Composition, registerRoot, Still } from "remotion";
import { PulauRun, PULAU_RUN_FRAMES } from "./stories/pulau-run";
import { Pilot, PILOT_FRAMES } from "./stories/pilot";
import { Sampul } from "./stories/sampul";
import { UjiSelatSunda, UJI_FRAMES } from "./stories/uji-selat-sunda";

const Root: React.FC = () => (
  <>
    {/* Cerita contoh (final, sudah disetujui) */}
    <Composition id="Contoh" component={PulauRun} durationInFrames={PULAU_RUN_FRAMES} fps={30} width={1080} height={1920} />
    <Still id="Sampul" component={Sampul} width={1080} height={1350} />
    {/* Cerita uji pembeli (dibuat hanya dari SKILL.md + kit) */}
    <Composition id="Uji" component={UjiSelatSunda} durationInFrames={UJI_FRAMES} fps={30} width={1080} height={1920} />
    {/* Nama lama, tetap bisa dirender */}
    <Composition id="Cerita" component={PulauRun} durationInFrames={PULAU_RUN_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Pilot" component={Pilot} durationInFrames={PILOT_FRAMES} fps={30} width={1080} height={1920} />
  </>
);

registerRoot(Root);
