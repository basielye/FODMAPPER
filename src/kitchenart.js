/* The kitchen scene: original SVG art for the room, the cupboard, fridge and freezer doors, and the tools as they stand on
 * the counter. Fixed art built by the page. Its only inputs are yes/no flags and tool ids looked up in fixed tables; nothing
 * from Claude or from saved data is ever put into the markup.
 * The room is drawn on a 400 x 680 grid; the page places doors and tools on the same grid (see ROOM below). */
(function (root) {
  const svg = (vb, body, cls, extra) => `<svg viewBox="${vb}"${cls ? ` class="${cls}"` : ""}${extra ? " " + extra : ""} aria-hidden="true" focusable="false">${body}</svg>`;

  // Where things are, in room units (x, y, width, height). The page uses these to put buttons over the drawing.
  const ROOM = {
    w: 400, h: 680,
    cupboard: [18, 64, 158, 156],
    fridge: [303, 109, 86, 319],
    freezer: [303, 434, 86, 156],
    rail: [18, 238, 160, 62], // hanging utensils, below the rail at y 237
    counterHob: [6, 262, 168, 66], // tools standing on the counter, when the hob takes the right part
    counterFull: [6, 262, 290, 66],
    hobSlots: [[205, 324], [263, 324]], // centre x and baseline of the two burners that hold a pan
    hob: [176, 300, 116, 40],
    oven: [173, 344, 122, 136],
  };

  // ---------- The room ----------
  const cabDrawer = (x, y, w, hh) => `
    <rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="2" fill="url(#kr-cabf)" stroke="#8a9b7c" stroke-width="1.2"/>
    <rect x="${x + 6}" y="${y + 6}" width="${w - 12}" height="${hh - 12}" rx="1.5" fill="none" stroke="#97a889" stroke-width="1"/>
    <path d="M${x + 6} ${y + hh - 6}V${y + 7.5}q0-1.5 1.5-1.5H${x + w - 6}" fill="none" stroke="#d2ddc6" stroke-width=".9"/>
    <rect x="${x + w / 2 - 9}" y="${y + hh / 2 - 1.7}" width="18" height="3.4" rx="1.7" fill="#c9a24a"/>
    <rect x="${x + w / 2 - 8}" y="${y + hh / 2 - 1.2}" width="16" height="1" rx=".5" fill="#f3dc95"/>`;
  const cabDoor = (x, y, w, hh, knobX) => `
    <rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="2" fill="url(#kr-cabf)" stroke="#8a9b7c" stroke-width="1.2"/>
    <path d="M${x + 8} ${y + hh - 10}V${y + 34}Q${x + w / 2} ${y + 10} ${x + w - 8} ${y + 34}V${y + hh - 10}z" fill="#a9ba99" stroke="#93a485" stroke-width="1.1"/>
    <path d="M${x + 8.8} ${y + hh - 11}V${y + 34.5}Q${x + w / 2} ${y + 11.5} ${x + w - 8.8} ${y + 34.5}" fill="none" stroke="#d2ddc6" stroke-width="1"/>
    <circle cx="${knobX}" cy="${y + 18}" r="3.2" fill="#b38b35"/><circle cx="${knobX - .8}" cy="${y + 17.2}" r="1.1" fill="#f3dc95"/>`;

  function room(o) {
    const hob = !!(o && o.hob), oven = !!(o && o.oven);
    const floorLines = [-180, -100, -20, 60, 140, 220, 300, 380, 460, 540, 620].map((xb) => `M${(200 + (xb - 200) * 0.56).toFixed(1)} 600L${xb} 680`).join("");
    return svg("0 0 400 680", `
    <defs>
      <linearGradient id="kr-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9d0ad"/><stop offset=".5" stop-color="#f3e2c6"/><stop offset="1" stop-color="#eed9b9"/></linearGradient>
      <radialGradient id="kr-glow" cx="244" cy="160" r="240" gradientUnits="userSpaceOnUse"><stop offset="0" style="stop-color:var(--k-glow)"/><stop offset="1" stop-color="#fff3d6" stop-opacity="0"/></radialGradient>
      <radialGradient id="kr-vig" cx="200" cy="300" r="470" gradientUnits="userSpaceOnUse"><stop offset=".55" stop-color="#3c1e0a" stop-opacity="0"/><stop offset="1" stop-color="#3c1e0a" stop-opacity=".22"/></radialGradient>
      <linearGradient id="kr-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--k-sky1)"/><stop offset="1" style="stop-color:var(--k-sky2)"/></linearGradient>
      <linearGradient id="kr-down" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2414" stop-opacity=".26"/><stop offset="1" stop-color="#3a2414" stop-opacity="0"/></linearGradient>
      <linearGradient id="kr-aoL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3a2414" stop-opacity="0"/><stop offset="1" stop-color="#3a2414" stop-opacity=".22"/></linearGradient>
      <linearGradient id="kr-cab" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#a3b394"/><stop offset=".5" stop-color="#b3c2a4"/><stop offset="1" stop-color="#a0b091"/></linearGradient>
      <linearGradient id="kr-cabf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#bfcdb1"/><stop offset="1" stop-color="#aebe9f"/></linearGradient>
      <linearGradient id="kr-marble" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9e3d6"/><stop offset="1" stop-color="#faf7f1"/></linearGradient>
      <linearGradient id="kr-edge" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f0e8"/><stop offset="1" stop-color="#d3ccbe"/></linearGradient>
      <linearGradient id="kr-steel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e6e9eb"/><stop offset=".5" stop-color="#c4cacf"/><stop offset="1" stop-color="#dfe3e6"/></linearGradient>
      <linearGradient id="kr-ovenwin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#15181b"/><stop offset=".7" stop-color="#23201c"/><stop offset="1" stop-color="#5a3a1e"/></linearGradient>
      <linearGradient id="kr-fridge" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ddbf78"/><stop offset=".18" stop-color="#f1dca2"/><stop offset=".6" stop-color="#f7e6b3"/><stop offset="1" stop-color="#d9bb73"/></linearGradient>
      <linearGradient id="kr-fin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e3edf2"/></linearGradient>
      <linearGradient id="kr-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9673f"/><stop offset="1" stop-color="#c97a50"/></linearGradient>
      <radialGradient id="kr-under" cx="97" cy="229" r="95" gradientUnits="userSpaceOnUse" gradientTransform="translate(0 229) scale(1 .42) translate(0 -229)"><stop offset="0" style="stop-color:var(--k-under)"/><stop offset="1" stop-color="#fff1c8" stop-opacity="0"/></radialGradient>
      <pattern id="kr-tile" x="0" y="227" width="18" height="18" patternUnits="userSpaceOnUse">
        <rect width="18" height="18" fill="#f7f2e7"/>
        <path d="M9 3.6L10.4 7.6 14.4 9 10.4 10.4 9 14.4 7.6 10.4 3.6 9 7.6 7.6z" fill="#7aa3c6" opacity=".7"/>
        <circle cx="9" cy="9" r="1.5" fill="#e8c57a"/>
        <path d="M0 0h2L0 2zM18 0h-2L18 2zM0 18h2L0 16zM18 18h-2l2-2z" fill="#e4bf86" opacity=".75"/>
        <path d="M0 .2H18M.2 0V18" stroke="#e0d6c2" stroke-width=".5"/>
      </pattern>
      <pattern id="kr-gingham" width="5" height="5" patternUnits="userSpaceOnUse"><rect width="5" height="5" fill="#fbf4ea"/><rect width="2.5" height="5" fill="#d9584a" opacity=".42"/><rect width="5" height="2.5" fill="#d9584a" opacity=".42"/></pattern>
    </defs>

    <!-- wall, beam and window light -->
    <rect width="400" height="604" fill="url(#kr-wall)"/>
    <rect width="400" height="604" fill="url(#kr-glow)"/>
    <rect width="400" height="17" fill="#6e4a2f"/>
    <path d="M0 5.5h400M0 11h400" stroke="#5c3d26" stroke-width=".7" opacity=".7"/>
    <rect y="17" width="400" height="12" fill="url(#kr-down)"/>

    <!-- painted plates above the window -->
    <g transform="translate(222 44)"><circle cx="1.5" cy="2" r="13" fill="#5a3a1c" opacity=".14"/><circle r="13" fill="#f8f3e7" stroke="#2f6fa3" stroke-width="2.2"/><circle r="8.6" fill="none" stroke="#2f6fa3" stroke-width=".8" stroke-dasharray="2 1.6"/><ellipse cy="1" rx="4.4" ry="3.3" fill="#f2c94c"/><path d="M1 -2.4q3-3 5.4-1q-3 2.2-5.4 1z" fill="#4f8a3a"/></g>
    <g transform="translate(266 44)"><circle cx="1.5" cy="2" r="13" fill="#5a3a1c" opacity=".14"/><circle r="13" fill="#f8f3e7" stroke="#b9472f" stroke-width="2.2"/><circle r="8.6" fill="none" stroke="#e0a03a" stroke-width="1"/><g fill="#2f6fa3"><circle cy="-3.4" r="2.3"/><circle cx="3.3" cy="-.8" r="2.3"/><circle cx="2" cy="3" r="2.3"/><circle cx="-2" cy="3" r="2.3"/><circle cx="-3.3" cy="-.8" r="2.3"/></g><circle r="1.6" fill="#f2b632"/></g>

    <!-- wall cupboard: shadow, top decor, body, the inside you see when the doors open -->
    <rect x="18" y="58" width="168" height="176" rx="4" fill="#5a3a1c" opacity=".09"/>
    <rect x="21" y="60" width="170" height="182" rx="8" fill="#5a3a1c" opacity=".05"/>
    <g transform="translate(30 28)"><path d="M4 6q-2.5 8 2 16h14q4.5-8 2-16l2-4H2z" fill="#2f6fa3"/><path d="M5 11h16" stroke="#f5efe1" stroke-width="2"/><path d="M6 16h14" stroke="#f2b632" stroke-width="1.3"/><path d="M22.5 8q6.5 1 4.5 7.5q-1.2 3-4.5 3" stroke="#2f6fa3" stroke-width="2.6" fill="none"/></g>
    <g><path d="M118 40h44l-4.5 10h-35z" fill="#c8964f"/><path d="M120 43.5h40M122 47h36" stroke="#9a6d33" stroke-width="1"/><path d="M127 40q13-13 26 0" stroke="#9a6d33" stroke-width="2" fill="none"/></g>
    <rect x="8" y="49" width="178" height="5" rx="1.5" fill="#c7d4ba"/>
    <rect x="11" y="54" width="172" height="7" fill="#8a9b7c"/>
    <rect x="14" y="60" width="166" height="164" fill="url(#kr-cab)"/>
    <rect x="18" y="64" width="158" height="156" fill="#4b301c"/>
    <path d="M30 64v156M58 64v156M98 64v156M131 64v156M160 64v156" stroke="#5a3a22" stroke-width="2"/>
    <g fill="#9a6a40"><rect x="18" y="114" width="158" height="4"/><rect x="18" y="166" width="158" height="4"/></g>
    <g opacity=".9">
      <rect x="26" y="96" width="11" height="18" rx="2" fill="#e0b04a"/><rect x="41" y="100" width="13" height="14" rx="2" fill="#c8553d"/><rect x="58" y="92" width="9" height="22" rx="2" fill="#f4efe3"/><rect x="104" y="98" width="15" height="16" rx="1" fill="#d6a865"/><rect x="123" y="102" width="10" height="12" rx="2" fill="#2f6fa3"/><rect x="146" y="94" width="12" height="20" rx="2" fill="#7a9a3a"/>
      <rect x="28" y="150" width="14" height="16" rx="1" fill="#efe6d5"/><rect x="46" y="146" width="10" height="20" rx="2" fill="#d7382b"/><rect x="108" y="152" width="18" height="14" rx="1" fill="#f2c14e"/><rect x="132" y="148" width="9" height="18" rx="2" fill="#c9b43a"/>
      <rect x="30" y="204" width="20" height="16" rx="2" fill="#e3c98c"/><rect x="112" y="200" width="12" height="20" rx="2" fill="#6b4a35"/><rect x="140" y="206" width="16" height="14" rx="2" fill="#f4efe3"/>
    </g>
    <rect x="12" y="220" width="170" height="7" fill="#8a9b7c"/>
    <rect x="12" y="226" width="170" height="1.6" fill="#6f7f62"/>

    <!-- arched window with hills, café curtains and basil on the sill -->
    <path d="M193 218V110a51 51 0 0 1 102 0v108z" fill="#dcc29b"/>
    <path d="M198 214V112a46 46 0 0 1 92 0v102z" fill="#7a5233"/>
    <path d="M203 210V112a41 41 0 0 1 82 0v98z" fill="url(#kr-sky)"/>
    <circle cx="268" cy="104" r="9" style="fill:var(--k-sun)"/>
    <path d="M263 95a9.5 9.5 0 1 0 11 13a7.5 7.5 0 1 1-11-13z" style="fill:var(--k-moon)"/>
    <g style="fill:var(--k-star)"><circle cx="216" cy="102" r=".9"/><circle cx="232" cy="88" r="1.1"/><circle cx="252" cy="120" r=".8"/><circle cx="279" cy="128" r=".9"/><circle cx="225" cy="130" r=".7"/></g>
    <path d="M203 178q20-16 40-8t42-10v50h-82z" fill="#a9c27a"/>
    <path d="M203 194q26-12 52-2t30-6v24h-82z" fill="#7da24f"/>
    <g transform="translate(246 172)"><rect width="15" height="9" fill="#ead0a8"/><path d="M-2 .5l9.5-6.5 9.5 6.5z" fill="#b9472f"/><rect x="6" y="4" width="3" height="5" fill="#7a5233"/></g>
    <g fill="#3f6b33"><path d="M218 196q-4-26 2-38q6 12 2 38z"/><path d="M229 194q-3-17 1-25q4 8 1 25z"/><path d="M277 188q-4-23 2-33q5 10 2 33z"/></g>
    <path d="M209 128l18-18v18l-18 18z" fill="#fff" opacity=".16"/>
    <path d="M244 70v140M203 150h82" stroke="#7a5233" stroke-width="3.5"/>
    <path d="M203 210V112a41 41 0 0 1 82 0v98" fill="none" stroke="#5e3f27" stroke-width="1.4"/>
    <rect x="200" y="156" width="88" height="2.4" rx="1.2" fill="#b08a3e"/>
    <path d="M203 158h23q-4 22 3 52h-26z" fill="url(#kr-gingham)"/><path d="M209 160q-1 24 2 49M216 160q-2 24 2 49" stroke="#c9b9a0" stroke-width=".6" fill="none"/>
    <path d="M285 158h-23q4 22-3 52h26z" fill="url(#kr-gingham)"/><path d="M279 160q1 24-2 49M272 160q2 24-2 49" stroke="#c9b9a0" stroke-width=".6" fill="none"/>
    <rect x="191" y="211" width="106" height="7" rx="1.5" fill="#efe7d8"/><rect x="191" y="217" width="106" height="3" fill="#cdc1ab"/>
    <g transform="translate(232 190)"><path d="M0 9h17l-2 12H2z" fill="#c26a43"/><rect x="-1" y="7" width="19" height="3" rx="1" fill="#a95632"/><g fill="#4f9a46"><ellipse cx="4" cy="3.5" rx="5" ry="3.4"/><ellipse cx="13" cy="2.5" rx="5" ry="3.6"/><ellipse cx="8.5" cy="-2.6" rx="4.4" ry="4"/></g><ellipse cx="9" cy="1.5" rx="3" ry="2" fill="#6cb85c"/></g>

    <!-- majolica backsplash, under-cupboard light, sunlight on the tiles, brass rail -->
    <rect x="0" y="227" width="298" height="88" fill="url(#kr-tile)"/>
    <rect x="0" y="225" width="298" height="2.6" fill="#e9ddc5"/>
    <rect x="0" y="227" width="298" height="10" fill="url(#kr-down)" opacity=".6"/>
    <rect x="0" y="200" width="298" height="70" fill="url(#kr-under)"/>
    <rect x="20" y="227.4" width="154" height="1.4" fill="#fff6dc" opacity=".9"/>
    <path d="M206 214L150 314H256L286 214z" style="fill:var(--k-ray)"/>
    <circle cx="20" cy="237" r="2.7" fill="#9a7731"/><circle cx="176" cy="237" r="2.7" fill="#9a7731"/>
    <rect x="18" y="235.6" width="160" height="2.9" rx="1.45" fill="#c9a24a"/><rect x="18" y="235.9" width="160" height=".9" fill="#f6e3a3" opacity=".85"/>

    <!-- the fridge-freezer: wall shadow, body, the insides behind the doors, feet, plant on top -->
    <rect x="286" y="96" width="12" height="506" fill="url(#kr-aoL)"/>
    <path d="M298 600V124q0-24 24-24h50q24 0 24 24v476z" fill="url(#kr-fridge)"/>
    <path d="M299 124q0-23 23-23h50q23 0 23 23" fill="none" stroke="#fff" stroke-width="1.2" opacity=".5"/>
    <rect x="304" y="110" width="84" height="317" rx="12" fill="url(#kr-fin)"/>
    <ellipse cx="346" cy="122" rx="30" ry="9" fill="#fffbe8" opacity=".9"/>
    <g fill="#cfe2eb"><rect x="306" y="186" width="80" height="3"/><rect x="306" y="258" width="80" height="3"/><rect x="306" y="330" width="80" height="3"/></g>
    <g opacity=".85"><rect x="312" y="164" width="12" height="22" rx="2" fill="#eef3f8"/><rect x="328" y="172" width="18" height="14" rx="2" fill="#f5cf55"/><rect x="350" y="168" width="10" height="18" rx="2" fill="#d7382b"/><rect x="316" y="240" width="22" height="18" rx="2" fill="#c9564a"/><rect x="344" y="244" width="14" height="14" rx="2" fill="#f4f1ea"/><rect x="314" y="312" width="16" height="18" rx="2" fill="#7fa7c9"/><rect x="336" y="316" width="22" height="14" rx="2" fill="#f1ead7"/></g>
    <rect x="306" y="372" width="80" height="50" rx="4" fill="#dbe9ef" opacity=".9"/>
    <rect x="300" y="427" width="94" height="7" fill="#c9ad66"/>
    <rect x="304" y="436" width="84" height="152" rx="4" fill="#e1eef5"/>
    <path d="M308 474h76M308 520h76M308 562h76" stroke="#b5cfdc" stroke-width="2"/>
    <g fill="#fff" opacity=".7"><circle cx="318" cy="446" r="1.2"/><circle cx="362" cy="452" r="1"/><circle cx="340" cy="498" r="1.3"/><circle cx="376" cy="540" r="1"/></g>
    <rect x="306" y="597" width="11" height="6" rx="1.5" fill="#8c9399"/><rect x="377" y="597" width="11" height="6" rx="1.5" fill="#8c9399"/>
    <g transform="translate(340 72)"><path d="M0 14h24l-2.5 14h-19z" fill="#efe3cc"/><path d="M0 14h24v2.5H0z" fill="#d8c9ad"/><g fill="#5c9a4a"><ellipse cx="4" cy="10" rx="6" ry="4" transform="rotate(-25 4 10)"/><ellipse cx="20" cy="8" rx="6" ry="4" transform="rotate(25 20 8)"/><ellipse cx="12" cy="4" rx="5" ry="5"/></g><path d="M2 22q-14 6-20 22" stroke="#4f8a3a" stroke-width="1.4" fill="none"/><g fill="#6aab55"><ellipse cx="-8" cy="31" rx="4" ry="2.6" transform="rotate(-50 -8 31)"/><ellipse cx="-15" cy="40" rx="4" ry="2.6" transform="rotate(-70 -15 40)"/></g></g>

    <!-- counter: marble top, the hob or a chopping board, front edge -->
    <path d="M0 314h298l2 16H0z" fill="url(#kr-marble)"/>
    <g stroke="#c8bfb0" stroke-width=".6" fill="none" opacity=".85"><path d="M10 316.5q30 6 60 2t54 8"/><path d="M140 315.5q20 9 46 6t40 7"/><path d="M52 327.5q40-6 90-2"/></g>
    <rect x="0" y="314" width="298" height="1.3" fill="#3a2414" opacity=".14"/>
    ${hob ? `
    <path d="M178 315.6h110l1.6 12.6H176.4z" fill="#26282b"/>
    <path d="M178 315.6h110l.3 2.2H177.7z" fill="#53575c"/>
    <g fill="#4d5156"><ellipse cx="204" cy="319.4" rx="10.5" ry="1.9"/><ellipse cx="262" cy="319.4" rx="9" ry="1.7"/><ellipse cx="201" cy="324.8" rx="13.5" ry="2.5"/><ellipse cx="266" cy="324.8" rx="12" ry="2.3"/></g>
    <g fill="#141517"><ellipse cx="204" cy="319.1" rx="5" ry="1"/><ellipse cx="262" cy="319.1" rx="4.2" ry=".9"/><ellipse cx="201" cy="324.5" rx="6.5" ry="1.3"/><ellipse cx="266" cy="324.5" rx="5.8" ry="1.2"/></g>
    <g stroke="#0e0f10" stroke-width="1.1"><path d="M182 322h50M240 322h46M181 327h52M240 327h47"/></g>` : `
    <path d="M206 317h66l3 9h-72z" fill="#c8915a"/><path d="M203 326h72v2.4h-72z" fill="#9c6a3a"/><circle cx="268" cy="321" r="1.8" fill="#9c6a3a"/>
    <path d="M214 320q20 2 40-1" stroke="#b07d4a" stroke-width=".6" fill="none"/>`}
    <rect x="0" y="330" width="300" height="8" fill="url(#kr-edge)"/>
    <rect x="0" y="330" width="300" height=".9" fill="#fff" opacity=".9"/>
    ${hob ? `<g fill="#e9e6df" stroke="#8d8a83" stroke-width=".6"><circle cx="190" cy="334" r="2.6"/><circle cx="207" cy="334" r="2.6"/><circle cx="258" cy="334" r="2.6"/><circle cx="275" cy="334" r="2.6"/></g><g stroke="#4a4844" stroke-width=".8"><path d="M190 331.8v2.2M207 331.8v2.2M258 331.8v2.2M275 331.8v2.2"/></g>` : ""}

    <!-- lower cabinets, the oven, plinth -->
    <rect x="0" y="338" width="298" height="248" fill="url(#kr-cab)"/>
    <rect x="0" y="338" width="298" height="9" fill="url(#kr-down)"/>
    ${cabDrawer(5, 345, 80, 36)}${cabDrawer(88, 345, 80, 36)}
    ${cabDoor(5, 386, 80, 198, 79)}${cabDoor(88, 386, 80, 198, 94)}
    ${oven ? `
    <rect x="173" y="344" width="122" height="136" rx="3" fill="url(#kr-steel)" stroke="#8c9399" stroke-width="1"/>
    <rect x="176" y="347" width="116" height="15" rx="2" fill="#2b2e31"/>
    <g fill="#d9dde0"><circle cx="186" cy="354.5" r="4"/><circle cx="198" cy="354.5" r="4"/><circle cx="270" cy="354.5" r="4"/><circle cx="282" cy="354.5" r="4"/></g>
    <g stroke="#4d5156" stroke-width="1.1"><path d="M186 351v3.4M198 351v3.4M270 351v3.4M282 351v3.4"/></g>
    <rect x="222" y="350.5" width="24" height="8" rx="1.5" fill="#111"/><rect x="225.5" y="353" width="17" height="3" rx="1" fill="#ffb347" opacity=".9"/>
    <rect x="190" y="364" width="3" height="4.5" fill="#9aa1a6"/><rect x="275" y="364" width="3" height="4.5" fill="#9aa1a6"/>
    <rect x="184" y="367" width="100" height="4.6" rx="2.3" fill="#f1f3f5" stroke="#9aa1a6" stroke-width=".8"/>
    <rect x="179" y="375" width="110" height="99" rx="4" fill="#1b1f23"/>
    <rect x="190" y="386" width="88" height="66" rx="3" fill="url(#kr-ovenwin)"/>
    <path d="M190 428h88M190 440h88" stroke="#3b4045" stroke-width="1"/>
    <path d="M198 386h20l-30 66v-28z" fill="#fff" opacity=".08"/>
    ${cabDrawer(173, 486, 122, 98)}` : `
    ${cabDrawer(173, 345, 122, 36)}${cabDoor(173, 386, 122, 198, 179)}`}
    <rect x="0" y="584" width="298" height="16" fill="#6b7b5e"/>
    <rect x="0" y="584" width="298" height="2" fill="#56644b"/>

    <!-- terracotta floor, shadows, the cat's bowl -->
    <rect y="600" width="400" height="80" fill="url(#kr-floor)"/>
    <path d="M0 606h400M0 614h400M0 625h400M0 640h400M0 659h400" stroke="#e9b48f" stroke-width=".9" opacity=".55"/>
    <path d="${floorLines}" stroke="#e9b48f" stroke-width=".9" opacity=".55"/>
    <rect y="600" width="400" height="14" fill="url(#kr-down)"/>
    <g transform="translate(250 646)"><ellipse cy="6.5" rx="14" ry="3" fill="#3a2414" opacity=".18"/><path d="M-12 0h24l-3 6.5h-18z" fill="#c8553d"/><ellipse rx="12" ry="2.6" fill="#e27a5f"/><ellipse rx="9" ry="1.6" fill="#8a5a33"/></g>
    <rect width="400" height="680" fill="url(#kr-vig)"/>
  `, "room", 'preserveAspectRatio="none"');
  }

  // ---------- Doors (drawn separately so they can swing open) ----------
  const cupboardDoor = (side) => svg("0 0 79 156", `
    <defs><linearGradient id="kd-c" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c1cfb3"/><stop offset=".55" stop-color="#b6c5a7"/><stop offset="1" stop-color="#a9b99a"/></linearGradient></defs>
    <rect x=".7" y=".7" width="77.6" height="154.6" rx="2" fill="url(#kd-c)" stroke="#869778" stroke-width="1.4"/>
    <path d="M9 146V32Q39.5 6 70 32V146z" fill="#a8b998" stroke="#91a283" stroke-width="1.2"/>
    <path d="M9.9 145V32.5Q39.5 7.8 69 32.5" fill="none" stroke="#d3dec7" stroke-width="1.2"/>
    <path d="M70 32V146H9" fill="none" stroke="#8a9b7c" stroke-width=".8" opacity=".6"/>
    <circle cx="${side === "L" ? 71 : 8}" cy="134" r="3.4" fill="#b38b35"/><circle cx="${side === "L" ? 70.1 : 7.1}" cy="133.1" r="1.2" fill="#f6e3a3"/>`, "leafart", 'preserveAspectRatio="none"');

  const fridgeDoor = () => svg("0 0 86 319", `
    <defs>
      <linearGradient id="kd-f" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e6cc8b"/><stop offset=".28" stop-color="#f6e4ad"/><stop offset=".7" stop-color="#f9eab9"/><stop offset="1" stop-color="#e2c57f"/></linearGradient>
      <linearGradient id="kd-ch" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9aa3aa"/><stop offset=".45" stop-color="#ffffff"/><stop offset="1" stop-color="#8c959c"/></linearGradient>
    </defs>
    <path d="M0 319V13Q0 0 13 0H73Q86 0 86 13V319z" fill="url(#kd-f)"/>
    <path d="M74 5q7 2 7 12V312" stroke="#fff" stroke-width="2" opacity=".45" fill="none"/>
    <rect x="0" y="0" width="1.6" height="319" fill="#7a5a20" opacity=".18"/>
    <rect x="7" y="70" width="4" height="10" rx="1" fill="#8c959c"/><rect x="7" y="138" width="4" height="10" rx="1" fill="#8c959c"/>
    <rect x="9" y="66" width="7" height="86" rx="3.5" fill="url(#kd-ch)"/>
    <g transform="translate(60 44)"><ellipse rx="7.5" ry="5.5" fill="#f2c94c"/><ellipse cx="-2" cy="-1.6" rx="2.6" ry="1.4" fill="#fff" opacity=".45"/><path d="M5.5 -3l3.5-2.4" stroke="#4f8a3a" stroke-width="2.2" stroke-linecap="round"/></g>
    <g transform="rotate(-4 52 176)"><rect x="35" y="154" width="35" height="42" fill="#fffdf6"/><path d="M40 166h24M40 172h20M40 178h22M40 184h14" stroke="#7fa7c9" stroke-width="1.1"/><circle cx="52.5" cy="155" r="3.2" fill="#c8553d"/></g>
    <g transform="translate(30 254)"><rect x="-6" y="-6" width="12" height="12" rx="2" fill="#2f6fa3" transform="rotate(45)"/><circle r="2" fill="#f2b632"/></g>`, "leafart", 'preserveAspectRatio="none"');

  const freezerDoor = () => svg("0 0 86 156", `
    <defs>
      <linearGradient id="kd-z" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e6cc8b"/><stop offset=".28" stop-color="#f6e4ad"/><stop offset=".7" stop-color="#f9eab9"/><stop offset="1" stop-color="#e2c57f"/></linearGradient>
      <linearGradient id="kd-ch2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#8c959c"/></linearGradient>
    </defs>
    <path d="M0 0H86V148Q86 156 78 156H8Q0 156 0 148z" fill="url(#kd-z)"/>
    <path d="M81 4V150" stroke="#fff" stroke-width="2" opacity=".45"/>
    <rect x="0" y="0" width="1.6" height="156" fill="#7a5a20" opacity=".18"/>
    <rect x="22" y="9" width="42" height="7" rx="3.5" fill="url(#kd-ch2)"/><rect x="26" y="6" width="4" height="5" fill="#8c959c"/><rect x="56" y="6" width="4" height="5" fill="#8c959c"/>
    <g transform="translate(64 128)" stroke="#7fa7c9" stroke-width="1.6" stroke-linecap="round" fill="none"><path d="M0 -8V8M-6.9 -4L6.9 4M-6.9 4L6.9 -4"/><path d="M-2 -6l2 2 2-2M-2 6l2-2 2 2"/></g>`, "leafart", 'preserveAspectRatio="none"');

  // ---------- Tools as they stand in the kitchen ----------
  // Width in room units, and the lowest y of each 48-unit icon, so it can stand on the counter or hang from the rail.
  const SIZE = {
    microwave: 66, airfryer: 50, grill: 54, toaster: 46, kettle: 44, pan: 58, saucepan: 52, pot: 54, wok: 58, casserole: 52,
    tray: 58, ovendish: 52, tin: 46, muffin: 50, stone: 52, blender: 54, stickblender: 40, processor: 52, mixer: 48, whisk: 34,
    grater: 36, peeler: 30, sieve: 44, bowl: 48, jug: 40, scale: 48, rollingpin: 52, steamer: 46, slowcooker: 52, pressure: 52,
    waffle: 50, sandwich: 48, mortar: 40, thermo: 32, skewer: 36, paper: 44, foil: 44, film: 44, hob: 60, oven: 60,
  };
  const BOTTOM = {
    hob: 40, oven: 42, microwave: 39, airfryer: 43, grill: 38, toaster: 40, kettle: 40, pan: 35, saucepan: 36, pot: 40, wok: 36,
    casserole: 40, tray: 34, ovendish: 36, tin: 36, muffin: 36, stone: 37, blender: 42, stickblender: 43, processor: 43, mixer: 41,
    whisk: 42, grater: 42, peeler: 44, sieve: 38, bowl: 38, jug: 40, scale: 41, rollingpin: 29, steamer: 38, slowcooker: 40,
    pressure: 40, waffle: 40, sandwich: 38, mortar: 40, thermo: 44, skewer: 43, paper: 42, foil: 42, film: 42,
  };
  const size = (icon) => SIZE[icon] || 46;
  const bottom = (icon) => BOTTOM[icon] || 42;

  root.FodmapKitchen = { ROOM, room, cupboardDoor, fridgeDoor, freezerDoor, size, bottom };
})(typeof window !== "undefined" ? window : globalThis);
