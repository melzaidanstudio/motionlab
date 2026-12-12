import React from "react";
import { AbsoluteFill, Composition, Still, registerRoot } from "remotion";
import { FlashSale, FLASHSALE_FRAMES } from "./stories/flashsale";
import { Backdrop, C, Dress, MarkerNote, PriceTag, ProductCard, Shirt, SlamText, Sticker, StoreLogo, Ticker } from "./kit";

/** Sampul 4:5: hook "DISKON 50%?!", dua kartu foto produk berkipas, label harga sudah dicoret. */
const Sampul: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.field, overflow: "hidden" }}>
    <Backdrop frame={40} cx={540} cy={620} pulse={0.4} />
    <Ticker frame={40} y={56} angle={-3} dir={-1} height={96} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 150, display: "flex", justifyContent: "center", gap: 0 }}>
      <SlamText t={60} text="DISKON" size={150} color={C.paper} rotate={-4} />
    </div>
    <div style={{ position: "absolute", left: 50, top: 330 }}>
      <SlamText t={60} text="50%" size={230} color={C.acid} rotate={-4} />
    </div>
    <div style={{ position: "absolute", left: 770, top: 300 }}>
      <MarkerNote t={60} text="?!" size={190} color={C.paper} rotate={12} />
    </div>
    <ProductCard x={560} y={640} w={420} h={520} rotate={7} tint="#FFE7D6" name="Maxi Dress" sub="Rp139.500" photo="promo/dress.jpg" photoFit="contain" photoBg="#F1EEE9" photoPosition="50% 30%" photoZoom={1.18} photoTilt={-3} photoFloat={8}>
      <Dress size={300} sway={-4} />
    </ProductCard>
    <ProductCard x={70} y={620} w={460} h={560} rotate={-5} name="Kaos Polos" sub="katun, S-XXL" photo="promo/kaos.jpg" photoPosition="50% 50%" photoZoom={1.3} photoTilt={2} photoFloat={8}>
      <Shirt size={330} sway={3} />
    </ProductCard>
    <div style={{ position: "absolute", left: 430, top: 1140 }}>
      <PriceTag t={80} oldPrice={99000} newPrice={49500} w={560} h={350} swing={-5} />
    </div>
    <Sticker t={40} x={905} y={700} size={240} shape="burst" rotate={10} lines={[{ text: "-50%", big: true, size: 72 }, { text: "HARI INI", size: 24 }]} />
    <div style={{ position: "absolute", left: 50, top: 1240 }}>
      <StoreLogo size={0.62} t={60} tagline={false} />
    </div>
  </AbsoluteFill>
);

const Root: React.FC = () => (
  <>
    <Composition id="Contoh" component={FlashSale} durationInFrames={FLASHSALE_FRAMES} fps={30} width={1080} height={1920} />
    <Still id="Sampul" component={Sampul} width={1080} height={1350} />
  </>
);

registerRoot(Root);
