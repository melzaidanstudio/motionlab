import React from "react";
import { Composition, registerRoot, Still } from "remotion";
import { DIPO_FRAMES, DiponegoroCerita, DiponegoroSampul } from "./stories/diponegoro";
import { CERITA_FRAMES as PROK_FRAMES, ProklamasiCerita, ProklamasiSampul } from "./stories/proklamasi";
import { UJI_FRAMES, UjiGorengan } from "./stories/uji-gorengan";
import { PILOT_FRAMES, PilotProklamasi } from "./stories/pilot-proklamasi";

const Root: React.FC = () => (
  <>
    {/* cerita contoh utama: Kasus Lukisan Penangkapan Diponegoro */}
    <Composition id="Contoh" component={DiponegoroCerita} durationInFrames={DIPO_FRAMES} fps={30} width={1080} height={1920} />
    <Still id="Sampul" component={DiponegoroSampul} width={1080} height={1350} />
    <Composition id="Uji" component={UjiGorengan} durationInFrames={UJI_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Cerita" component={DiponegoroCerita} durationInFrames={DIPO_FRAMES} fps={30} width={1080} height={1920} />
    {/* contoh tambahan: Kasus Naskah Proklamasi (mesin tik, peta, tong sampah) */}
    <Composition id="Proklamasi" component={ProklamasiCerita} durationInFrames={PROK_FRAMES} fps={30} width={1080} height={1920} />
    <Still id="SampulProklamasi" component={ProklamasiSampul} width={1080} height={1350} />
    <Composition id="Pilot" component={PilotProklamasi} durationInFrames={PILOT_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
registerRoot(Root);
