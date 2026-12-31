// `catpost` set (short 154): the places in the story of the postal cats.
// set.place: "newyork" (brownstones, 1876) | "liege" (brick and stone houses by the Meuse) | "country" (road and hills outside Liège)
//   | "newsroom" (newspaper office at night) | "shop" (bookshelves and pet food today) | "studio" (TV news) | "postroom" (London, 1868)
// liege: the doorway is centred at x 0.8, stand people in it at y 0.04. studio: `flipAt` 0..1 is when the big screen changes from story to fact check.
// Only the back layer lives here; Sets.tsx draws its usual fx on top, and its foreground strip in "country" only.
import React from "react";

export interface ICatPost { place?: string; flipAt?: number }

const X0 = -160, W = 1400, G = 1250;
const INK = "#1c2233";
const S = { stroke: INK, strokeWidth: 5, strokeLinejoin: "round" as const };
const SKY: Record<string, string[]> = { day: ["#7fb4cc", "#c4e0de", "#f8edcc"], dusk: ["#4a4680", "#d8867a", "#fbd08c"] };
const N = (n: number) => Array.from({ length: n }).map((_, i) => i);

export const CatPostSet: React.FC<{ set: ICatPost; time: string; t: number; dur: number; dx: (d: number) => number; screen: string; screenGhost: string }> = ({ set, time, t, dur, dx, screen, screenGhost }) => {
  const place = set.place ?? "liege", dusk = time === "dusk", c = SKY[dusk ? "dusk" : "day"], id = `cp-${place}-${time}`;
  const L = (d: number, kids: React.ReactNode) => <g transform={`translate(${dx(d)} 0)`}>{kids}</g>;
  const svg = (kids: React.ReactNode, shade = 0.45) => <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
    <defs><linearGradient id={`${id}-s`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c[0]} /><stop offset="0.38" stopColor={c[1]} /><stop offset="0.6" stopColor={c[2]} /></linearGradient>
      <radialGradient id={`${id}-l`}><stop offset="0" stopColor="#ffdf96" stopOpacity={0.75} /><stop offset="1" stopColor="#ffdf96" stopOpacity={0} /></radialGradient>
      <linearGradient id={`${id}-f`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#1a0f08" stopOpacity={shade} /></linearGradient></defs>
    {kids}<rect x={X0} y={G} width={W} height={700} fill={`url(#${id}-f)`} /></svg>;
  const clouds = L(0.12, N(4).map((i) => { const x = ((i * 390 + t * (0.5 + i * 0.15)) % 1560) - 240, y = 270 + i * 90; return <g key={i} fill="#fff8e6" opacity={dusk ? 0.32 : 0.75}><ellipse cx={x} cy={y} rx={150} ry={24} /><ellipse cx={x + 30} cy={y - 22} rx={78} ry={29} /></g>; }));
  const sky = <><rect x={X0} y={0} width={W} height={1920} fill={`url(#${id}-s)`} />{clouds}</>;
  const cobbles = (base: string) => <><rect x={X0} y={G - 6} width={W} height={700} fill={base} />{N(9).map((r) => N(20).map((i) => { const w = 74 + r * 12; return <rect key={`${r}-${i}`} x={X0 + i * w + (r % 2) * (w / 2)} y={G + 8 + r * 44 + r * r * 4} width={w - 10} height={32 + r * 6} rx={13} fill="#fff3da" opacity={0.08 + ((i * 7 + r * 3) % 4) * 0.045} />; }))}</>;
  const boards = (a: string, b: string) => <><rect x={X0} y={1240} width={W} height={700} fill={a} />{N(17).map((i) => <line key={i} x1={X0 + i * 90} y1={1240} x2={540 + (X0 + i * 90 - 540) * 1.8} y2={1940} stroke={b} strokeWidth={5} />)}</>;
  const glass = dusk ? "#ffd98a" : "#6d92a4";

  if (place === "country") return svg(<>{sky}
    <circle cx={820} cy={560} r={92} fill="#fff4cc" opacity={0.9} />
    {L(0.25, <><path d={`M ${X0} 1010 Q 60 860 300 960 T 760 920 T 1240 960 V 1300 H ${X0} Z`} fill="#93b8a8" />
      {/* Liège on the horizon, a long walk away */}
      <g fill="#6f8f96">{N(13).map((i) => <path key={i} d={`M ${90 + i * 26} 965 v ${-34 - ((i * 17) % 28)} l 13 -16 l 13 16 v 60 z`} />)}<path d="M 196 930 v -88 l 14 -54 l 14 54 v 88 z M 320 930 v -66 q 16 -26 32 0 v 66 z" /></g></>)}
    {L(0.5, <><path d={`M ${X0} 1090 Q 200 960 520 1070 T 1240 1030 V 1400 H ${X0} Z`} fill="#8fb35e" />
      {N(7).map((i) => <path key={i} d={`M ${-120 + i * 60} ${1096 - i * 3} q 40 -34 96 -30`} stroke="#6f9446" strokeWidth={7} fill="none" />)}
      <g transform="translate(870 1050)"><rect x={-90} y={-92} width={180} height={104} fill="#e8d6b0" {...S} /><path d="M -110 -88 L -70 -156 H 70 L 110 -88 Z" fill="#b8573a" {...S} /><rect x={-22} y={-50} width={44} height={62} fill="#5a3a28" {...S} /><rect x={-72} y={-60} width={34} height={34} fill="#6d92a4" {...S} /><rect x={40} y={-60} width={34} height={34} fill="#6d92a4" {...S} /></g>
      {[560, 610, 664, 1010, 1060].map((x, i) => <g key={x}><rect x={x - 6} y={1010} width={12} height={70} fill="#5a3a28" /><ellipse cx={x + Math.sin((t + i * 20) / 26) * 3} cy={940} rx={24} ry={92 + (i % 3) * 14} fill={i % 2 ? "#4f7f42" : "#5f8f4a"} {...S} /></g>)}</>)}
    {L(1, <><path d={`M ${X0} 1190 Q 300 1130 620 1190 T 1240 1170 V 1960 H ${X0} Z`} fill="#7aa548" />
      <path d="M 470 1180 Q 640 1230 480 1330 Q 260 1450 -160 1540 V 1960 H 1240 V 1700 Q 760 1560 900 1400 Q 960 1270 560 1176 Z" fill="#dcbf8a" stroke="#a88a58" strokeWidth={6} />
      <path d="M 520 1200 Q 700 1290 560 1400 Q 380 1560 200 1920 M 560 1200 Q 800 1300 720 1440 Q 700 1600 820 1920" stroke="#b8975f" strokeWidth={9} fill="none" />
      {N(26).map((i) => { const x = X0 + ((i * 211) % W), y = 1215 + ((i * 97) % 130); return x > 380 && x < 960 ? null : <g key={i}><path d={`M ${x} ${y + 24} q -3 -14 0 -24`} stroke="#4f7f32" strokeWidth={5} /><circle cx={x} cy={y} r={9} fill={["#e8564a", "#fff3d0", "#f0b82e"][i % 3]} stroke={INK} strokeWidth={3} /></g>; })}
    </>)}
  </>);

  if (place === "newsroom") return svg(<>
    <rect x={X0} y={0} width={W} height={1920} fill="#3d3140" />
    {L(0.3, <>{N(18).map((i) => <rect key={i} x={X0 + i * 80} y={0} width={36} height={1240} fill="#463849" />)}
      {/* tall windows on a gaslit New York night */}
      {[40, 760].map((x, k) => <g key={x}><path d={`M ${x} 1130 V 920 Q ${x + 140} 800 ${x + 280} 920 V 1130 Z`} fill="#26365c" {...S} strokeWidth={14} stroke="#8a5a34" />{N(6).map((i) => <path key={i} d={`M ${x + 8 + i * 45} 1124 v ${-60 - ((i * 37 + k * 20) % 70)} h 40 v ${60 + ((i * 37 + k * 20) % 70)} z`} fill="#182440" />)}{N(9).map((i) => <rect key={i} x={x + 18 + i * 28} y={1080 + ((i * 23) % 34)} width={8} height={11} fill="#ffd98a" opacity={(Math.floor(t / 40) + i) % 5 ? 0.9 : 0.25} />)}<circle cx={x + 200} cy={920} r={20} fill="#fff3d0" /><path d={`M ${x + 140} 860 V 1130 M ${x} 1020 H ${x + 280}`} stroke="#8a5a34" strokeWidth={10} /><rect x={x - 14} y={1130} width={308} height={22} fill="#8a5a34" {...S} /></g>)}
      {/* pinned proofs, and a clock */}
      {[[380, 900, -3], [500, 890, 2], [620, 905, -2], [390, 1040, 2], [510, 1050, -3], [630, 1040, 3]].map(([x, y, r], i) => <g key={i} transform={`rotate(${r} ${x} ${y})`}><rect x={x} y={y} width={92} height={122} fill={i % 2 ? "#f0dcb0" : "#f8efd8"} {...S} /><path d={`M ${x + 12} ${y + 22} h 68`} stroke={INK} strokeWidth={9} />{N(5).map((q) => <path key={q} d={`M ${x + 12} ${y + 44 + q * 15} h ${q % 2 ? 56 : 68}`} stroke="#9a9080" strokeWidth={4} />)}<circle cx={x + 46} cy={y + 6} r={6} fill="#c8362c" /></g>)}</>)}
    <rect x={X0} y={1200} width={W} height={42} fill="#5e3418" {...S} />{L(1, boards("#8a5a36", "#6a4024"))}
    <ellipse cx={540} cy={1620} rx={600} ry={170} fill="#3f6a6a" {...S} /><ellipse cx={540} cy={1620} rx={540} ry={144} fill="none" stroke="#e8c46a" strokeWidth={8} />
    <circle cx={620} cy={1180} r={560} fill={`url(#${id}-l)`} opacity={0.62 + 0.03 * Math.sin(t / 9)} />
  </>, 0.5);

  if (place === "shop") return svg(<>
    <rect x={X0} y={0} width={W} height={1920} fill="#f0d9ae" />
    {L(0.3, <>{N(9).map((i) => <g key={i}><rect x={X0 + i * 160} y={0} width={80} height={860} fill="#f6e4c0" /><path d={`M ${X0 + i * 160 + 80} 0 v 420`} stroke={INK} strokeWidth={4} /><path d={`M ${X0 + i * 160 + 40} 470 q 40 -56 80 0 z`} fill="#3f8a9a" {...S} /><circle cx={X0 + i * 160 + 80} cy={478} r={12} fill="#fff6d0" /></g>)}
      {[[X0, 700], [580, 660]].map(([x, w], k) => <g key={x}><rect x={x} y={870} width={w} height={376} fill="#a8683a" {...S} />{[0, 1, 2].map((r) => <g key={r}><rect x={x + 16} y={886 + r * 118} width={w - 32} height={104} fill="#6a3f22" />
        {k === 0 ? N(23).map((i) => { const h = 90 - ((i * 5 + r * 3) % 5) * 8; return <rect key={i} x={x + 22 + i * 28.5} y={990 + r * 118 - h} width={25} height={h} fill={["#c8362c", "#e8b03c", "#3f7a9a", "#5f8a4a", "#8a5a7a", "#f4efe0"][(i * 5 + r) % 6]} stroke={INK} strokeWidth={3} />; })
          : N(8).map((i) => <g key={i}><rect x={x + 28 + i * 77} y={918 + r * 118} width={60} height={72} rx={6} fill={["#e8b03c", "#5f8a4a", "#c86a8a", "#3f7a9a"][(i + r) % 4]} {...S} strokeWidth={4} /><path d={`M ${x + 40 + i * 77} ${966 + r * 118} l 6 -26 l 9 10 h 8 l 9 -10 l 4 26 q -18 12 -36 0 z`} fill="#fffaf0" /></g>)}</g>)}</g>)}</>)}
    <rect x={X0} y={1236} width={W} height={24} fill="#6a3f22" {...S} />{L(1, <>{N(8).map((r) => N(16).map((i) => { const y = 1258 + r * 62 + r * r * 5; return <rect key={`${r}${i}`} x={X0 + i * 100 - 60} y={y} width={100} height={74 + r * 10} fill={(i + r) % 2 ? "#8fc0b4" : "#eef2e4"} />; }))}</>)}
  </>, 0.35);

  if (place === "studio") { const q = set.flipAt ?? 1, on = t / Math.max(1, dur) >= q, f = Math.min(1, Math.abs(t - q * dur) / 5);
    return svg(<>
      <rect x={X0} y={0} width={W} height={1920} fill="#1f3a5e" />
      {L(0.3, <>{N(12).map((i) => <path key={i} d={`M ${X0 + i * 130} 0 L ${X0 + i * 130 - 160} 1240 h 64 L ${X0 + i * 130 + 64} 0 Z`} fill="#28507c" opacity={0.7 + 0.3 * Math.sin(t / 24 + i)} />)}
        {[120, 420, 720, 1000].map((x) => <g key={x}><rect x={x - 36} y={330} width={72} height={56} rx={8} fill={INK} /><path d={`M ${x - 30} 386 L ${x - 130} 1240 H ${x + 130} L ${x + 30} 386 Z`} fill="#fff6d0" opacity={0.07} /></g>)}
        <rect x={X0} y={300} width={W} height={26} fill={INK} />
        <rect x={470} y={876} width={560} height={350} rx={16} fill="#0f1626" {...S} />
        <g transform={`translate(750 0) scale(${f} 1) translate(-750 0)`}><rect x={490} y={896} width={520} height={310} fill={on ? "#5a2430" : "#86bccb"} />
          {!on && <><path d="M 490 1110 q 130 -60 260 0 t 260 -10 V 1206 H 490 Z" fill="#8fb35e" /><path d="M 560 1090 v -90 l 30 -40 l 30 40 v 90 z M 880 1100 v -70 l 30 -34 l 30 34 v 70 z" fill="#b8674a" {...S} /></>}
          <g transform="translate(622 930) scale(0.52)" dangerouslySetInnerHTML={{ __html: on ? screenGhost : screen }} />
          {on && <path d="M 600 930 L 900 1180 M 900 930 L 600 1180" stroke="#ff5a4a" strokeWidth={26} strokeLinecap="round" />}</g></>)}
      <rect x={X0} y={1226} width={W} height={26} fill="#c8362c" {...S} /><rect x={X0} y={1250} width={W} height={700} fill="#2f4a72" />{L(1, N(15).map((i) => <line key={i} x1={X0 + i * 100} y1={1250} x2={540 + (X0 + i * 100 - 540) * 1.8} y2={1940} stroke="#6fa0d0" strokeWidth={4} opacity={0.4} />))}
      <ellipse cx={540} cy={1640} rx={640} ry={170} fill="#3f6496" {...S} />
    </>); }

  if (place === "postroom") return svg(<>
    <rect x={X0} y={0} width={W} height={1920} fill="#6f8a78" />
    {L(0.3, <>{N(16).map((i) => <rect key={i} x={X0 + i * 90} y={0} width={42} height={860} fill="#7b9785" />)}
      {[70, 740].map((x) => <g key={x}><path d={`M ${x} 1080 V 560 Q ${x + 135} 400 ${x + 270} 560 V 1080 Z`} fill="#f6e8c4" {...S} strokeWidth={14} stroke="#5a3a24" /><path d={`M ${x + 135} 480 V 1080 M ${x} 700 H ${x + 270} M ${x} 890 H ${x + 270}`} stroke="#5a3a24" strokeWidth={9} /><path d={`M ${x + 20} 1080 L ${x + 250} 1080 L ${x + 60} 1920 H ${x - 330} Z`} fill="#fff1c0" opacity={0.15 + 0.03 * Math.sin(t / 24)} /></g>)}
      <circle cx={540} cy={620} r={74} fill="#fffaf0" {...S} strokeWidth={14} />{N(12).map((i) => <path key={i} d="M 540 562 v 12" stroke={INK} strokeWidth={6} transform={`rotate(${i * 30} 540 620)`} />)}<path d="M 540 620 V 576" stroke={INK} strokeWidth={8} transform={`rotate(${t * 0.5} 540 620)`} /><path d="M 540 620 V 588" stroke={INK} strokeWidth={10} transform="rotate(118 540 620)" />
      <rect x={X0} y={930} width={W} height={300} fill="#7a4a2a" {...S} />
      {N(39).map((i) => { const x = X0 + 14 + (i % 13) * 106, y = 944 + Math.floor(i / 13) * 95; return <g key={i}><rect x={x} y={y} width={96} height={84} fill="#46281a" stroke={INK} strokeWidth={4} />{N(4).map((k) => <rect key={k} x={x + 10 + k * 20} y={y + 24 + ((i * 3 + k) % 4) * 8} width={16} height={60 - ((i * 3 + k) % 4) * 8} fill={["#fffaf0", "#f0dcb0", "#dbe6ea"][(i + k) % 3]} stroke={INK} strokeWidth={3} />)}</g>; })}</>)}
    <rect x={X0} y={1216} width={W} height={34} fill="#5a3420" {...S} />{L(1, <>{boards("#a87848", "#80552e")}
      {/* the mouse hole and spilled money orders */}
      <path d="M 910 1250 v -30 q 28 -44 56 0 v 30 z" fill="#1a1012" {...S} />{[[160, 1330, -12], [420, 1300, 8], [980, 1420, -6]].map(([x, y, r], i) => <rect key={i} x={x} y={y} width={78} height={30} fill="#fffaf0" {...S} strokeWidth={4} transform={`rotate(${r} ${x} ${y})`} />)}</>)}
  </>);

  // ---- streets ----
  const ny = place === "newyork", DX = 864;
  const win = (x: number, y: number, w: number, h: number, k: string, shut?: string) => <g key={k}>{shut && <path d={`M ${x - w * 0.5} ${y} h ${w * 0.44} v ${h} h ${-w * 0.44} z M ${x + w * 1.06} ${y} h ${w * 0.44} v ${h} h ${-w * 0.44} z`} fill={shut} {...S} strokeWidth={4} />}<rect x={x - 9} y={y - 22} width={w + 18} height={24} fill="#efe2c6" {...S} strokeWidth={4} /><rect x={x} y={y} width={w} height={h} fill={glass} {...S} /><path d={`M ${x + w / 2} ${y} v ${h} M ${x} ${y + h * 0.42} h ${w}`} stroke="#fffaf0" strokeWidth={7} /><rect x={x - 11} y={y + h} width={w + 22} height={14} fill="#efe2c6" {...S} strokeWidth={4} /></g>;
  if (ny) return svg(<>{sky}
    {L(0.25, <g fill={dusk ? "#7a6480" : "#9fb0b8"}>{N(12).map((i) => <rect key={i} x={X0 + i * 122} y={600 + ((i * 47) % 90)} width={112} height={500} />)}<path d="M 480 620 v -90 l 40 -190 l 40 190 v 90 z" /></g>)}
    {L(0.6, N(4).map((i) => { const x = X0 + 20 + i * 345, b = ["#8f5040", "#a8644a", "#7d4a44", "#9a5a40"][i]; return <g key={i}>
      <rect x={x} y={640} width={345} height={G - 636} fill={b} {...S} /><path d={`M ${x - 10} 640 h 365 v -34 h -365 z`} fill="#5a3a34" {...S} />{N(9).map((q) => <rect key={q} x={x + 8 + q * 38} y={640} width={18} height={22} fill="#5a3a34" />)}
      {win(x + 40, 700, 70, 120, `a${i}`)}{win(x + 138, 700, 70, 120, `b${i}`)}{win(x + 236, 700, 70, 120, `c${i}`)}{win(x + 40, 890, 70, 140, `d${i}`)}{win(x + 138, 890, 70, 140, `e${i}`)}
      <rect x={x + 222} y={880} width={100} height={210} fill={["#2f5a4a", "#c8362c", "#2f3f6a", "#c8963c"][i]} {...S} /><path d={`M ${x + 210} 880 L ${x + 272} 846 L ${x + 334} 880 Z`} fill="#efe2c6" {...S} />
      {N(5).map((q) => <rect key={q} x={x + 206 - q * 10} y={1090 + q * 32} width={132 + q * 14} height={34} fill="#b88a70" {...S} strokeWidth={4} />)}<path d={`M ${x + 10} 1180 h 146 M ${x + 10} 1246 h 146 ${N(8).map((q) => `M ${x + 14 + q * 20} 1172 v 78`).join(" ")}`} stroke={INK} strokeWidth={7} />{win(x + 40, 1090, 90, 70, `f${i}`)}</g>; }))}
    {L(1, <>{cobbles("#9a8a7c")}<rect x={X0} y={G - 6} width={W} height={150} fill="#d0c2ac" />{N(14).map((i) => <path key={i} d={`M ${X0 + i * 120} ${G - 6} l ${(i - 6) * 10} 150`} stroke={INK} strokeWidth={4} opacity={0.25} />)}<rect x={X0} y={G + 142} width={W} height={24} fill="#efe2c6" {...S} />
      <g transform="translate(985 0)"><rect x={-10} y={930} width={20} height={420} fill="#26304a" {...S} /><path d="M -34 930 L -24 850 H 24 L 34 930 Z" fill="#ffe6a0" {...S} /><path d="M -34 850 L 0 812 L 34 850 Z" fill="#26304a" {...S} /><rect x={-22} y={1336} width={44} height={22} fill="#26304a" {...S} /></g></>)}
  </>);

  return svg(<>{sky}
    {L(0.25, <><path d={`M ${X0} 900 Q 200 780 480 850 T 1240 800 V 1200 H ${X0} Z`} fill={dusk ? "#6a5a7c" : "#8fb09a"} />
      <g fill={dusk ? "#5a4a70" : "#7d98a4"} ><path d="M 250 860 V 600 h 22 l 30 -110 l 30 110 h 22 V 860 Z M 354 860 V 700 h 170 V 860 Z M 350 704 l 90 -60 l 90 60 z" /></g></>)}
    {L(0.6, <>{N(5).map((i) => { const x = X0 + i * 282 - 10, h = [520, 460, 540, 480, 530][i], y = G - h, b = ["#b8573f", "#d8b888", "#a84a3c", "#c98a5a", "#b05a44"][i], sh = ["#3f6a5a", "#7a3a34", "#2f5a7a", "#4a6a4a", "#3f6a5a"][i]; return <g key={i}>
      <path d={`M ${x - 12} ${y} L ${x + 44} ${y - 120} H ${x + 238} L ${x + 294} ${y} Z`} fill={dusk ? "#46466a" : "#566076"} {...S} /><path d={`M ${x + 112} ${y - 34} v -56 l 29 -30 l 29 30 v 56 z`} fill="#efe2c6" {...S} /><rect x={x + 127} y={y - 84} width={28} height={44} fill={glass} {...S} strokeWidth={4} />
      <rect x={x + 206} y={y - 168} width={36} height={86} fill="#96503a" {...S} />{[0, 1, 2].map((k) => { const a = (t * 0.7 + k * 42 + i * 17) % 126; return <circle key={k} cx={x + 224 + a * 0.7} cy={y - 176 - a} r={11 + a * 0.28} fill="#fff8ee" opacity={0.42 * (1 - a / 126)} />; })}
      <rect x={x} y={y} width={282} height={h} fill={b} {...S} />{/* Mosan style: brick with limestone bands */}{N(Math.floor(h / 84)).map((r) => <rect key={r} x={x} y={y + 40 + r * 84} width={282} height={11} fill="#efe2c6" opacity={0.85} />)}{N(6).map((r) => <g key={r}><rect x={x} y={y + r * 84} width={r % 2 ? 18 : 28} height={34} fill="#efe2c6" /><rect x={x + (r % 2 ? 264 : 254)} y={y + r * 84} width={r % 2 ? 18 : 28} height={34} fill="#efe2c6" /></g>)}
      {win(x + 58, y + 66, 52, 104, `a${i}`, sh)}{win(x + 176, y + 66, 52, 104, `b${i}`, sh)}{i !== 3 && <>{win(x + 58, y + 262, 52, 118, `c${i}`, sh)}{win(x + 176, y + 262, 52, 118, `d${i}`, sh)}</>}{i !== 3 && <g>{[58, 176].map((q) => <g key={q}><rect x={x + q - 10} y={y + 380} width={72} height={20} fill="#8a5230" {...S} strokeWidth={4} />{N(5).map((k) => <circle key={k} cx={x + q - 4 + k * 15} cy={y + 374} r={9} fill={["#e8564a", "#f0b82e", "#fff3d0"][(k + i) % 3]} stroke={INK} strokeWidth={3} />)}</g>)}</g>}</g>; })}</>)}
    {L(1, <>
      {/* the open front door: fixed to the ground plane so people line up with it */}
      <rect x={DX - 122} y={862} width={244} height={G - 850} fill="#efe2c6" {...S} /><rect x={DX - 90} y={890} width={180} height={G - 880} fill="#f8cf86" {...S} /><rect x={DX - 90} y={1130} width={180} height={122} fill="#b8804a" /><path d={`M ${DX - 90} 890 l -46 26 v ${G - 920} l 46 -10 z`} fill="#2f6a5a" {...S} /><circle cx={DX + 50} cy={936} r={17} fill="#fff6d8" {...S} /><path d={`M ${DX - 140} 862 h 280 l -24 -34 h -232 z`} fill="#566076" {...S} /><rect x={DX - 134} y={G - 6} width={268} height={26} fill="#efe2c6" {...S} />
      {cobbles(dusk ? "#7a6a72" : "#a8967c")}<rect x={DX - 134} y={G - 6} width={268} height={26} fill="#efe2c6" {...S} />{dusk && <circle cx={DX} cy={1120} r={320} fill={`url(#${id}-l)`} opacity={0.7} />}
    </>)}
  </>);
};
