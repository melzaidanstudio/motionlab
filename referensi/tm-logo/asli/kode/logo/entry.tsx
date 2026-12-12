/**
 * Komposisi gaya Logo Reveal.
 * - Contoh: cerita contoh Kopi Teduh (3 resep + kartu penutup), 1080x1920.
 * - Sampul: still 1080x1350.
 * - Garis / Kepingan / Timbul / Penutup: tiap resep sendiri, 9:16, siap dipakai sebagai intro/outro.
 * - GarisKotak (1:1) dan GarisLebar (16:9): resep garis untuk feed dan YouTube. Resep lain juga bisa dibuat
 *   kotak/lebar dengan cara yang sama karena semua tata letak dihitung dari ukuran komposisi.
 */
import React from "react";
import { Composition, registerRoot, Still } from "remotion";
import { Assemble } from "./kit/Assemble";
import { Emboss3D } from "./kit/Emboss3D";
import { EndCard } from "./kit/EndCard";
import { LineDraw } from "./kit/LineDraw";
import { DURATION, KopiTeduh, KopiTeduhCover } from "./stories/kopiTeduh";
import { KOPI_TEDUH } from "./stories/kopiTeduhLogo";

const Garis: React.FC = () => <LineDraw spec={KOPI_TEDUH} />;
const Kepingan: React.FC = () => <Assemble spec={KOPI_TEDUH} />;
const Timbul: React.FC = () => <Emboss3D spec={KOPI_TEDUH} />;
const Penutup: React.FC = () => <EndCard spec={KOPI_TEDUH} />;

const Root: React.FC = () => (
  <>
    <Composition id="Contoh" component={KopiTeduh} durationInFrames={DURATION} fps={30} width={1080} height={1920} />
    <Still id="Sampul" component={KopiTeduhCover} width={1080} height={1350} />
    <Composition id="Garis" component={Garis} durationInFrames={150} fps={30} width={1080} height={1920} />
    <Composition id="Kepingan" component={Kepingan} durationInFrames={150} fps={30} width={1080} height={1920} />
    <Composition id="Timbul" component={Timbul} durationInFrames={150} fps={30} width={1080} height={1920} />
    <Composition id="Penutup" component={Penutup} durationInFrames={120} fps={30} width={1080} height={1920} />
    <Composition id="GarisKotak" component={Garis} durationInFrames={150} fps={30} width={1080} height={1080} />
    <Composition id="GarisLebar" component={Garis} durationInFrames={150} fps={30} width={1920} height={1080} />
  </>
);

registerRoot(Root);
