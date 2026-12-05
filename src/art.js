/* Original SVG art for the app: item icons, the Italian kitchen, the animals and the meal placeholder.
 * Everything here is fixed art built by the page; nothing comes from Claude or from saved data. */
(function (root) {
  const svg = (vb, body, cls) => `<svg viewBox="${vb}" ${cls ? `class="${cls}"` : ""} aria-hidden="true" focusable="false">${body}</svg>`;

  // ---------- Food icons: a few base shapes, coloured per category ----------
  const SH = {
    jar: (a, b) => `<rect x="12" y="14" width="24" height="28" rx="5" fill="${a}"/><rect x="11" y="9" width="26" height="7" rx="2" fill="${b}"/><rect x="15" y="22" width="18" height="10" rx="2" fill="#fff" opacity=".75"/>`,
    can: (a, b) => `<rect x="12" y="11" width="24" height="30" rx="3" fill="${a}"/><ellipse cx="24" cy="11" rx="12" ry="3.5" fill="${b}"/><rect x="12" y="20" width="24" height="11" fill="#fff" opacity=".7"/>`,
    bottle: (a, b) => `<rect x="20" y="5" width="8" height="9" rx="1.5" fill="${b}"/><path d="M17 16q7-5 14 0v24q0 3-3 3h-8q-3 0-3-3z" fill="${a}"/><rect x="18" y="26" width="12" height="8" rx="1" fill="#fff" opacity=".75"/>`,
    bag: (a, b) => `<path d="M12 14l3-5h18l3 5v26q0 3-3 3H15q-3 0-3-3z" fill="${a}"/><path d="M15 9h18l-2 5H17z" fill="${b}"/><circle cx="24" cy="28" r="6" fill="#fff" opacity=".75"/>`,
    box: (a, b) => `<rect x="10" y="10" width="28" height="32" rx="2" fill="${a}"/><rect x="10" y="10" width="28" height="6" fill="${b}"/><rect x="14" y="21" width="20" height="13" rx="2" fill="#fff" opacity=".75"/>`,
    carton: (a, b) => `<path d="M14 15l4-8h12l4 8v27H14z" fill="${a}"/><path d="M18 7h12l4 8H14z" fill="${b}"/><rect x="17" y="24" width="14" height="10" rx="1" fill="#fff" opacity=".75"/>`,
    cup: (a, b) => `<path d="M12 16h24l-3 26H15z" fill="${a}"/><rect x="10" y="12" width="28" height="5" rx="2" fill="${b}"/><rect x="16" y="24" width="16" height="7" rx="1" fill="#fff" opacity=".7"/>`,
    fish: (a, b) => `<path d="M6 24q12-13 28 0q-16 13-28 0z" fill="${a}"/><path d="M33 24l9-8v16z" fill="${b}"/><circle cx="13" cy="22" r="1.8" fill="#222"/><path d="M20 18q3 6 0 12" stroke="#fff" stroke-width="1.5" fill="none" opacity=".6"/>`,
    meat: (a, b) => `<path d="M10 22q2-12 16-12q14 0 13 14q-1 12-14 13q-14 0-15-15z" fill="${a}"/><path d="M15 23q2-7 10-7q8 0 8 8" stroke="${b}" stroke-width="3" fill="none"/><circle cx="31" cy="30" r="3" fill="#f4ede4"/>`,
    cheese: (a, b) => `<path d="M6 34l30-20 6 6v14z" fill="${a}"/><path d="M6 34h36v6H6z" fill="${b}"/><circle cx="25" cy="29" r="2.5" fill="${b}"/><circle cx="34" cy="25" r="1.8" fill="${b}"/>`,
    bread: (a, b) => `<path d="M8 30q0-14 16-14q16 0 16 14v8H8z" fill="${a}"/><path d="M15 22l3 6M23 20l3 6M31 22l3 6" stroke="${b}" stroke-width="2.2" stroke-linecap="round"/>`,
    herb: (a, b) => `<path d="M24 42V12" stroke="${b}" stroke-width="2.5"/><ellipse cx="17" cy="18" rx="6" ry="3.5" transform="rotate(-30 17 18)" fill="${a}"/><ellipse cx="31" cy="22" rx="6" ry="3.5" transform="rotate(30 31 22)" fill="${a}"/><ellipse cx="17" cy="29" rx="6" ry="3.5" transform="rotate(-30 17 29)" fill="${a}"/><ellipse cx="31" cy="33" rx="6" ry="3.5" transform="rotate(30 31 33)" fill="${a}"/><ellipse cx="24" cy="11" rx="3.5" ry="5" fill="${a}"/>`,
    potato: (a, b) => `<path d="M9 27q0-12 15-13q16 0 16 12q0 12-16 12q-15 0-15-11z" fill="${a}"/><circle cx="18" cy="24" r="1.4" fill="${b}"/><circle cx="29" cy="22" r="1.4" fill="${b}"/><circle cx="25" cy="31" r="1.4" fill="${b}"/>`,
    pasta: (a, b) => `<path d="M10 30q4-8 8 0t8 0t8 0t6-2M10 22q4-8 8 0t8 0t8 0t6-2" stroke="${a}" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M8 36h32" stroke="${b}" stroke-width="3" stroke-linecap="round"/>`,
    spice: (a, b) => `<rect x="15" y="16" width="18" height="26" rx="3" fill="${a}"/><path d="M15 16q9-7 18 0z" fill="${b}"/><rect x="15" y="12" width="18" height="5" rx="1.5" fill="${b}"/><circle cx="21" cy="14" r=".9" fill="#fff"/><circle cx="27" cy="14" r=".9" fill="#fff"/>`,
    sugar: (a, b) => `<rect x="10" y="24" width="13" height="13" rx="2" fill="${a}" stroke="${b}"/><rect x="25" y="24" width="13" height="13" rx="2" fill="${a}" stroke="${b}"/><rect x="17" y="11" width="13" height="13" rx="2" fill="${a}" stroke="${b}"/>`,
    nut: (a, b) => `<path d="M24 8q12 10 0 32q-12-22 0-32z" fill="${a}"/><path d="M24 12v24" stroke="${b}" stroke-width="1.5"/>`,
    bar: (a, b) => `<rect x="10" y="12" width="28" height="26" rx="2" fill="${a}"/><path d="M19 12v26M29 12v26M10 21h28M10 30h28" stroke="${b}" stroke-width="1.5"/>`,
    glass: (a, b) => `<path d="M13 10h22l-3 32H16z" fill="#dfeaf1" opacity=".8"/><path d="M14.5 20h19l-2 21H16.5z" fill="${a}"/><rect x="28" y="5" width="2.5" height="18" rx="1" fill="${b}" transform="rotate(15 29 14)"/>`,
    mug: (a, b) => `<rect x="10" y="16" width="22" height="24" rx="4" fill="${a}"/><path d="M32 21q8 0 8 7t-8 7" stroke="${a}" stroke-width="3.5" fill="none"/><path d="M16 8q3 4 0 7M23 8q3 4 0 7" stroke="${b}" stroke-width="2" fill="none" stroke-linecap="round"/>`,
    candy: (a, b) => `<ellipse cx="24" cy="24" rx="10" ry="7" fill="${a}"/><path d="M14 24l-8-6v12zM34 24l8-6v12z" fill="${b}"/>`,
    cookie: (a, b) => `<circle cx="24" cy="24" r="15" fill="${a}"/><circle cx="19" cy="19" r="2" fill="${b}"/><circle cx="29" cy="22" r="2" fill="${b}"/><circle cx="22" cy="30" r="2" fill="${b}"/><circle cx="31" cy="31" r="1.6" fill="${b}"/>`,
    cone: (a, b) => `<circle cx="24" cy="17" r="9" fill="${a}"/><path d="M15 21h18l-9 22z" fill="${b}"/>`,
    cube: (a, b) => `<path d="M10 18l14-7 14 7v16l-14 7-14-7z" fill="${a}"/><path d="M10 18l14 7 14-7M24 25v16" stroke="${b}" stroke-width="1.5" fill="none"/>`,
    bowl: (a, b) => `<path d="M7 22h34q-2 16-17 16T7 22z" fill="${a}"/><path d="M14 22q3-9 6 0M21 22q3-11 6 0M28 22q3-9 6 0" stroke="${b}" stroke-width="2.2" fill="none"/>`,
    drop: (a, b) => `<path d="M24 7q13 17 13 24a13 13 0 0 1-26 0q0-7 13-24z" fill="${a}"/><path d="M18 31q0 5 5 6" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/>`,
    egg: (a, b) => `<ellipse cx="24" cy="26" rx="11" ry="14" fill="${a}" stroke="${b}" stroke-width="1.5"/>`,
    fruit: (a, b) => `<circle cx="24" cy="27" r="13" fill="${a}"/><path d="M24 14q2-6 8-7q-1 6-8 7z" fill="${b}"/>`,
    veg: (a, b) => `<path d="M24 42L16 18h16z" fill="${a}"/><path d="M24 18l-6-10M24 18V7M24 18l6-10" stroke="${b}" stroke-width="2.5" stroke-linecap="round"/>`,
    leaf: (a, b) => `<path d="M10 38q0-28 28-28q0 28-28 28z" fill="${a}"/><path d="M10 38L32 16" stroke="${b}" stroke-width="2"/>`,
  };
  const CAT = {
    potato: ["potato", "#c89a5b", "#8a6233"], fries: ["box", "#f2c14e", "#d7382b"], pasta: ["pasta", "#f0c24b", "#b98a2c"], noodle: ["bowl", "#e9e2cf", "#c9a24a"],
    flour: ["bag", "#efe6d5", "#b99a6b"], grain: ["bag", "#e3c98c", "#9b7a3d"], baking: ["box", "#f3d9a8", "#c8553d"], stock: ["jar", "#e8b04a", "#7a4b1f"],
    bread: ["bread", "#d49a52", "#8e5a24"], cracker: ["box", "#e8c98e", "#9b6b2f"], cereal: ["box", "#f2c14e", "#3d6b9e"], spread: ["jar", "#d7382b", "#f2b632"],
    nut: ["nut", "#b9824b", "#7b4f26"], snack: ["bag", "#f2b632", "#d7382b"], chocolate: ["bar", "#5b3a29", "#3a2418"], drink: ["glass", "#f29e4c", "#d7382b"],
    tea: ["mug", "#5d8a52", "#b3c7ad"], coffee: ["mug", "#6b4a35", "#c7b09b"], fruit: ["fruit", "#f2994a", "#4f7a3a"], veg: ["leaf", "#4f8a3a", "#2c5221"],
    legume: ["can", "#c9a45a", "#8a8a8a"], pickle: ["jar", "#7a9a3a", "#3d5a2a"], icecream: ["cone", "#f5b7c5", "#d8a35d"], cheese: ["cheese", "#f5cf55", "#d9a92e"],
    sweets: ["candy", "#e5577a", "#f2b632"], cookie: ["cookie", "#d9a25f", "#6b4228"], herb: ["herb", "#4f9a46", "#2f5e2a"], spice: ["spice", "#c8553d", "#6d3b22"],
    sauce: ["bottle", "#d7382b", "#3d5a2a"], fat: ["box", "#f6e27a", "#e0b83a"], oil: ["bottle", "#c9b43a", "#3d5a2a"], sugar: ["sugar", "#ffffff", "#c9b9a0"],
    tofu: ["cube", "#f1ead7", "#c9bea0"], fish: ["fish", "#7fa7c9", "#4a7193"], meat: ["meat", "#c9564a", "#efd0c4"], milk: ["carton", "#eef3f8", "#3d7ac9"],
    yoghurt: ["cup", "#f4f1ea", "#7fa7c9"], dessert: ["cup", "#f2d59a", "#c8553d"], cream: ["carton", "#fbf6e9", "#c9a24a"], water: ["drop", "#6fb7e8", "#fff"],
    egg: ["egg", "#f6ead5", "#d8c3a0"], salt: ["spice", "#f4f4f4", "#7a7a7a"],
  };
  // Light from the top left and shade towards the bottom right, laid over the icon's own shape: gives flat icons some volume.
  let seq = 0;
  function vol(body) {
    const id = "v" + (++seq).toString(36);
    return `<defs><linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".42"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient>`
      + `<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="48" height="48" style="mask-type:alpha">${body}</mask></defs>${body}<rect width="48" height="48" fill="url(#${id}g)" mask="url(#${id})"/>`;
  }
  function foodIcon(f) {
    const key = (f && (f.icon && CAT[f.icon] ? f.icon : f.cat)) || "box";
    const [shape, a, b] = CAT[key] || ["box", "#ddd", "#999"];
    return svg("0 0 48 48", vol(SH[shape](a, b)), "ico");
  }

  // ---------- Tool icons ----------
  const M = "#5b6770", L = "#9aa7b0", W = "#e9eef1", C = "#c8553d", K = "#2b2b2b";
  const T = {
    hob: `<rect x="5" y="10" width="38" height="30" rx="3" fill="${K}"/><circle cx="16" cy="20" r="5" fill="none" stroke="${C}" stroke-width="2"/><circle cx="32" cy="20" r="4" fill="none" stroke="${L}" stroke-width="2"/><circle cx="16" cy="32" r="4" fill="none" stroke="${L}" stroke-width="2"/><circle cx="32" cy="32" r="5" fill="none" stroke="${L}" stroke-width="2"/>`,
    oven: `<rect x="6" y="6" width="36" height="36" rx="3" fill="${W}" stroke="${M}" stroke-width="2"/><rect x="11" y="16" width="26" height="20" rx="2" fill="${K}"/><rect x="13" y="18" width="22" height="9" fill="#f29e4c" opacity=".6"/><circle cx="14" cy="11" r="2" fill="${M}"/><circle cx="21" cy="11" r="2" fill="${M}"/>`,
    microwave: `<rect x="4" y="11" width="40" height="27" rx="3" fill="${W}" stroke="${M}" stroke-width="2"/><rect x="8" y="15" width="24" height="19" rx="2" fill="${K}"/><rect x="35" y="16" width="5" height="3" fill="${M}"/><rect x="35" y="22" width="5" height="3" fill="${M}"/>`,
    airfryer: `<path d="M12 10h24q4 0 4 5v24q0 4-4 4H12q-4 0-4-4V15q0-5 4-5z" fill="${K}"/><rect x="12" y="24" width="24" height="14" rx="3" fill="${M}"/><rect x="18" y="29" width="12" height="3" rx="1.5" fill="${L}"/><circle cx="24" cy="16" r="3" fill="${C}"/>`,
    grill: `<rect x="6" y="14" width="30" height="24" rx="3" fill="${K}"/><path d="M11 18v16M17 18v16M23 18v16M29 18v16" stroke="${M}" stroke-width="2"/><rect x="35" y="23" width="10" height="5" rx="2" fill="${M}"/>`,
    toaster: `<rect x="8" y="16" width="32" height="24" rx="8" fill="${L}"/><rect x="15" y="10" width="7" height="10" rx="1" fill="#d49a52"/><rect x="26" y="10" width="7" height="10" rx="1" fill="#d49a52"/><rect x="40" y="24" width="4" height="6" fill="${M}"/>`,
    kettle: `<path d="M13 18q11-10 22 0l3 22H10z" fill="${C}"/><path d="M15 14q9-8 18 0" stroke="${M}" stroke-width="3" fill="none"/><path d="M10 26l-6-4" stroke="${C}" stroke-width="4" stroke-linecap="round"/>`,
    pan: `<ellipse cx="20" cy="28" rx="15" ry="7" fill="${K}"/><ellipse cx="20" cy="26" rx="13" ry="5" fill="${M}"/><path d="M34 26l11-4" stroke="${K}" stroke-width="4" stroke-linecap="round"/>`,
    saucepan: `<rect x="8" y="18" width="24" height="18" rx="3" fill="${L}"/><rect x="7" y="16" width="26" height="4" rx="2" fill="${M}"/><path d="M33 20h12" stroke="${K}" stroke-width="4" stroke-linecap="round"/>`,
    pot: `<rect x="8" y="16" width="32" height="24" rx="4" fill="#b8733f"/><rect x="6" y="13" width="36" height="5" rx="2.5" fill="#8f5628"/><rect x="2" y="20" width="6" height="4" rx="2" fill="#8f5628"/><rect x="40" y="20" width="6" height="4" rx="2" fill="#8f5628"/>`,
    wok: `<path d="M4 20h34q-2 16-17 16T4 20z" fill="${K}"/><path d="M38 21l8-3" stroke="#8a6233" stroke-width="4" stroke-linecap="round"/>`,
    casserole: `<path d="M8 20h32v14q0 6-6 6H14q-6 0-6-6z" fill="${C}"/><path d="M8 20q16-10 32 0z" fill="#a8432f"/><rect x="21" y="11" width="6" height="4" rx="2" fill="${K}"/>`,
    tray: `<path d="M4 30l6-10h28l6 10z" fill="${L}"/><rect x="4" y="30" width="40" height="4" rx="1" fill="${M}"/>`,
    ovendish: `<path d="M6 22h36l-4 14H10z" fill="#e9ddc8"/><rect x="3" y="20" width="42" height="4" rx="2" fill="#cdbb9b"/><path d="M12 26h24" stroke="#d49a52" stroke-width="3"/>`,
    tin: `<rect x="8" y="18" width="32" height="18" rx="2" fill="${L}"/><rect x="6" y="16" width="36" height="4" rx="1" fill="${M}"/>`,
    muffin: `<rect x="6" y="18" width="36" height="18" rx="3" fill="${L}"/><circle cx="15" cy="24" r="4" fill="${M}"/><circle cx="24" cy="24" r="4" fill="${M}"/><circle cx="33" cy="24" r="4" fill="${M}"/><circle cx="15" cy="31" r="4" fill="${M}"/><circle cx="24" cy="31" r="4" fill="${M}"/><circle cx="33" cy="31" r="4" fill="${M}"/>`,
    stone: `<ellipse cx="24" cy="28" rx="19" ry="9" fill="#b98a60"/><ellipse cx="24" cy="26" rx="19" ry="9" fill="#d8b38a"/>`,
    blender: `<path d="M15 6h18l-3 24H18z" fill="#dfeaf1" stroke="${M}" stroke-width="1.5"/><rect x="13" y="30" width="22" height="12" rx="3" fill="${K}"/><circle cx="24" cy="36" r="2.5" fill="${C}"/>`,
    stickblender: `<rect x="20" y="4" width="9" height="22" rx="4" fill="${W}" stroke="${M}" stroke-width="1.5"/><rect x="22.5" y="26" width="4" height="12" fill="${L}"/><path d="M18 38h13l-2 5h-9z" fill="${M}"/>`,
    processor: `<rect x="10" y="30" width="28" height="12" rx="3" fill="${W}" stroke="${M}" stroke-width="1.5"/><path d="M12 30V12q0-4 4-4h16q4 0 4 4v18" fill="#dfeaf1" stroke="${M}" stroke-width="1.5"/><rect x="28" y="4" width="6" height="8" fill="${M}"/>`,
    mixer: `<path d="M8 14q0-6 6-6h18q6 0 6 6v4H8z" fill="${C}"/><path d="M16 18v14M24 18v14" stroke="${L}" stroke-width="2"/><ellipse cx="16" cy="35" rx="3" ry="5" fill="none" stroke="${L}" stroke-width="2"/><ellipse cx="24" cy="35" rx="3" ry="5" fill="none" stroke="${L}" stroke-width="2"/>`,
    whisk: `<path d="M24 4v14" stroke="${K}" stroke-width="4" stroke-linecap="round"/><path d="M24 18q-10 6-4 24q4 2 8 0q6-18-4-24M24 18v24" stroke="${L}" stroke-width="1.8" fill="none"/>`,
    grater: `<path d="M14 10h20l4 32H10z" fill="${L}"/><rect x="18" y="4" width="12" height="6" rx="3" fill="${K}"/><g fill="${K}"><circle cx="18" cy="20" r="1.2"/><circle cx="24" cy="20" r="1.2"/><circle cx="30" cy="20" r="1.2"/><circle cx="17" cy="28" r="1.2"/><circle cx="24" cy="28" r="1.2"/><circle cx="31" cy="28" r="1.2"/><circle cx="16" cy="36" r="1.2"/><circle cx="24" cy="36" r="1.2"/><circle cx="32" cy="36" r="1.2"/></g>`,
    peeler: `<rect x="21" y="22" width="7" height="22" rx="3" fill="${C}"/><path d="M17 6h15v14q0 3-3 3h-9q-3 0-3-3z" fill="none" stroke="${L}" stroke-width="2.5"/><path d="M24 8v12" stroke="${M}" stroke-width="2"/>`,
    sieve: `<circle cx="20" cy="24" r="13" fill="#dfeaf1" stroke="${M}" stroke-width="2"/><path d="M12 18h16M10 24h20M12 30h16M16 12v24M20 11v26M24 12v24" stroke="${L}" stroke-width=".8"/><path d="M33 24h12" stroke="${K}" stroke-width="3.5" stroke-linecap="round"/>`,
    bowl: `<path d="M5 20h38q-2 18-19 18T5 20z" fill="#e9ddc8"/><path d="M5 20h38" stroke="#cdbb9b" stroke-width="3" stroke-linecap="round"/>`,
    jug: `<path d="M12 10h20l2 30H12z" fill="#dfeaf1" stroke="${M}" stroke-width="1.5"/><path d="M34 16q8 0 8 8t-8 8" stroke="${M}" stroke-width="3" fill="none"/><path d="M16 18h6M16 25h6M16 32h6" stroke="${M}" stroke-width="1.5"/>`,
    scale: `<rect x="6" y="22" width="36" height="18" rx="4" fill="${W}" stroke="${M}" stroke-width="1.5"/><rect x="14" y="28" width="20" height="7" rx="1" fill="${K}"/><ellipse cx="24" cy="18" rx="17" ry="4" fill="${L}"/>`,
    rollingpin: `<rect x="10" y="19" width="28" height="10" rx="5" fill="#d8b38a"/><rect x="2" y="21.5" width="9" height="5" rx="2.5" fill="#a77b4f"/><rect x="37" y="21.5" width="9" height="5" rx="2.5" fill="#a77b4f"/>`,
    steamer: `<ellipse cx="24" cy="30" rx="18" ry="8" fill="#d8b38a"/><rect x="6" y="22" width="36" height="8" fill="#c79b6b"/><ellipse cx="24" cy="22" rx="18" ry="6" fill="#e5c39a"/><path d="M18 14q3 3 0 6M26 12q3 3 0 6" stroke="${L}" stroke-width="2" fill="none"/>`,
    slowcooker: `<rect x="8" y="18" width="32" height="22" rx="8" fill="${K}"/><ellipse cx="24" cy="18" rx="15" ry="5" fill="#dfeaf1" stroke="${M}"/><rect x="21" y="10" width="6" height="5" rx="2" fill="${M}"/><circle cx="24" cy="31" r="3" fill="${C}"/>`,
    pressure: `<rect x="8" y="18" width="32" height="22" rx="4" fill="${L}"/><path d="M8 18q16-9 32 0z" fill="${M}"/><path d="M30 14l14-4" stroke="${K}" stroke-width="4" stroke-linecap="round"/><rect x="22" y="8" width="4" height="6" fill="${C}"/>`,
    waffle: `<rect x="6" y="16" width="36" height="24" rx="5" fill="${K}"/><rect x="11" y="21" width="26" height="14" rx="2" fill="#d49a52"/><path d="M17 21v14M24 21v14M31 21v14M11 28h26" stroke="#a87436" stroke-width="1.5"/>`,
    sandwich: `<path d="M6 30q0-14 18-14t18 14v8H6z" fill="${C}"/><rect x="6" y="30" width="36" height="8" fill="${K}"/><rect x="18" y="20" width="12" height="3" rx="1.5" fill="${L}"/>`,
    mortar: `<path d="M8 24h32q-2 16-16 16T8 24z" fill="#b8b2a7"/><rect x="6" y="21" width="36" height="5" rx="2.5" fill="#9b958a"/><path d="M28 22l10-16" stroke="#7d776d" stroke-width="6" stroke-linecap="round"/>`,
    thermo: `<circle cx="16" cy="16" r="10" fill="${W}" stroke="${M}" stroke-width="2"/><path d="M16 16l5-4" stroke="${C}" stroke-width="2"/><path d="M22 22l20 20" stroke="${L}" stroke-width="3" stroke-linecap="round"/>`,
    skewer: `<path d="M6 42L42 6" stroke="#a77b4f" stroke-width="2.5"/><circle cx="16" cy="32" r="4" fill="${C}"/><rect x="21" y="23" width="7" height="7" rx="1.5" fill="#c9564a" transform="rotate(45 24.5 26.5)"/><circle cx="32" cy="16" r="4" fill="#4f8a3a"/>`,
    paper: `<rect x="6" y="18" width="30" height="14" rx="7" fill="#f4ecd8"/><ellipse cx="36" cy="25" rx="5" ry="7" fill="#e2d6b9"/><path d="M8 32l-2 10h22l2-10" fill="#f4ecd8"/>`,
    foil: `<rect x="6" y="18" width="30" height="14" rx="7" fill="#cfd6db"/><ellipse cx="36" cy="25" rx="5" ry="7" fill="#aeb8bf"/><path d="M8 32l-2 10h22l2-10" fill="#e3e8eb"/>`,
    film: `<rect x="6" y="18" width="30" height="14" rx="7" fill="#e6f1f7"/><ellipse cx="36" cy="25" rx="5" ry="7" fill="#c3dbe8"/><path d="M8 32l-2 10h22l2-10" fill="#eef6fa" opacity=".8"/>`,
  };
  const toolIcon = (t) => svg("0 0 48 48", vol(T[t && t.icon] || T.bowl), "ico");
  /** The same tool cut off at its lowest point (bottom, in icon units), so it can stand on the counter or hang from the rail. */
  const toolSprite = (t, bottom) => svg(`0 0 48 ${Math.max(20, Math.min(48, Number(bottom) || 48))}`, vol(T[t && t.icon] || T.bowl), "spr");

  // ---------- UI icons ----------
  const UI = {
    discover: `<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15.5 8.5l-2 5-5 2 2-5z" fill="currentColor"/>`,
    heart: `<path d="M12 20.5s-7.5-4.6-7.5-10A4.5 4.5 0 0 1 12 7.2a4.5 4.5 0 0 1 7.5 3.3c0 5.4-7.5 10-7.5 10z" fill="currentColor"/>`,
    heartline: `<path d="M12 20.5s-7.5-4.6-7.5-10A4.5 4.5 0 0 1 12 7.2a4.5 4.5 0 0 1 7.5 3.3c0 5.4-7.5 10-7.5 10z" fill="none" stroke="currentColor" stroke-width="2"/>`,
    star: `<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9l-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z" fill="currentColor"/>`,
    starline: `<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9l-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>`,
    trash: `<path d="M5 7h14M10 4h4M7 7l1 13h8l1-13M10 11v6M14 11v6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`,
    undo: `<path d="M9 7L4 12l5 5M4 12h10a6 6 0 0 1 0 12h-2" transform="translate(0 -3)" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`,
    kitchen: `<path d="M5 10h14v9a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2zM3 10h18M9 6c0-2 2-2 2-4M13 6c0-2 2-2 2-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`,
    cart: `<path d="M3 4h3l2.5 11h10l2-8H7.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="10" cy="19" r="1.6" fill="currentColor"/><circle cx="17" cy="19" r="1.6" fill="currentColor"/>`,
    list: `<path d="M8 6h12M8 12h12M8 18h12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="4" cy="6" r="1.4" fill="currentColor"/><circle cx="4" cy="12" r="1.4" fill="currentColor"/><circle cx="4" cy="18" r="1.4" fill="currentColor"/>`,
    filter: `<path d="M4 6h16M7 12h10M10 18h4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`,
    close: `<path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`,
    back: `<path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`,
    clock: `<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 7v5l3 2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`,
    hand: `<path d="M8 13V6.5a1.5 1.5 0 0 1 3 0V12m0-6.5a1.5 1.5 0 0 1 3 0V12m0-5a1.5 1.5 0 0 1 3 0v7c0 4-2.5 7-6 7-3 0-4.5-1.5-6-4l-2-3.5a1.4 1.4 0 0 1 2.3-1.6L8 13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`,
    flame: `<path d="M12 21c-4 0-6-2.6-6-6 0-4 4-6 3-11 3 2 7 5.5 7 10 0-1.5-.5-2.5-1.5-3.2.3 3-1.5 4-1.5 6a2 2 0 0 0 4 0" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>`,
    oven: `<rect x="4" y="4" width="16" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><rect x="7" y="10" width="10" height="7" rx="1" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8 7h.01M11 7h.01" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`,
    hourglass: `<path d="M7 3h10M7 21h10M8 3c0 5 8 5 8 9s-8 4-8 9M16 3c0 5-8 5-8 9s8 4 8 9" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>`,
    leaf: `<path d="M5 19C5 9 11 5 20 5c0 9-4 15-14 15M5 19l8-8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`,
    moon: `<path d="M19 15A8 8 0 0 1 9 5a8 8 0 1 0 10 10z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>`,
    plus: `<path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>`,
    minus: `<path d="M5 12h14" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>`,
    check: `<path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`,
    camera: `<path d="M4 8h3l2-3h6l2 3h3v11H4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="12" cy="13" r="3.5" fill="none" stroke="currentColor" stroke-width="2"/>`,
    play: `<path d="M8 5l11 7-11 7z" fill="currentColor"/>`,
    pause: `<path d="M7 5h3v14H7zM14 5h3v14h-3z" fill="currentColor"/>`,
    search: `<circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M16 16l4.5 4.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>`,
    house: `<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>`,
    shield: `<path d="M12 3l7 3v6c0 4.5-3 7.7-7 9-4-1.3-7-4.5-7-9V6z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M9 12l2 2 4-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`,
    pot: `<path d="M5 10h14v8a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3zM3 10h18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`,
  };
  const ui = (k, cls) => svg("0 0 24 24", UI[k] || "", cls || "ui");

  // ---------- The kitchen wall (window, hills, pans, chili ristra, basil) ----------
  const kitchenWall = () => svg("0 0 400 170", `
    <defs>
      <linearGradient id="kw-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fd0ea"/><stop offset="1" stop-color="#f6e7c5"/></linearGradient>
      <linearGradient id="kw-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--wall1)"/><stop offset="1" stop-color="var(--wall2)"/></linearGradient>
      <pattern id="kw-tile" width="20" height="20" patternUnits="userSpaceOnUse"><rect width="20" height="20" fill="#f4f1e8"/><path d="M10 2l8 8-8 8-8-8z" fill="#2f6fa3"/><circle cx="10" cy="10" r="2.6" fill="#f2b632"/></pattern>
    </defs>
    <rect width="400" height="170" fill="url(#kw-wall)"/>
    <g transform="translate(150 18)">
      <path d="M0 120V48a50 50 0 0 1 100 0v72z" fill="#7a5233"/>
      <path d="M8 116V49a42 42 0 0 1 84 0v67z" fill="url(#kw-sky)"/>
      <circle cx="70" cy="40" r="11" fill="#ffd26a"/>
      <path d="M8 96q22-22 46-6t38-10v36H8z" fill="#9db86b"/>
      <path d="M8 106q30-14 60-2t24-6v18H8z" fill="#6f9a4a"/>
      <g fill="#2f5a2a"><path d="M25 104q-5-26 3-40q8 14 3 40z"/><path d="M38 108q-4-20 2-32q6 12 2 32z"/><path d="M80 100q-4-22 3-34q6 12 2 34z"/></g>
      <path d="M50 8v108M8 70h84" stroke="#7a5233" stroke-width="4"/>
      <rect x="-6" y="116" width="112" height="8" rx="2" fill="#8f6440"/>
      <g transform="translate(70 96)"><path d="M0 20h22l-3 14H3z" fill="#c8553d"/><ellipse cx="6" cy="14" rx="7" ry="5" fill="#4f9a46"/><ellipse cx="16" cy="12" rx="7" ry="5" fill="#5fae52"/><ellipse cx="11" cy="7" rx="6" ry="5" fill="#4f9a46"/></g>
    </g>
    <g transform="translate(30 22)">
      <rect x="0" y="0" width="100" height="6" rx="2" fill="#8f6440"/>
      <g stroke="#7a5233" stroke-width="2"><path d="M18 6v14M50 6v10M82 6v16"/></g>
      <g transform="translate(6 20)"><circle cx="12" cy="18" r="16" fill="#c27a43"/><circle cx="12" cy="18" r="11" fill="#d9925a"/><rect x="9" y="-2" width="6" height="8" rx="2" fill="#7a4a24"/></g>
      <g transform="translate(40 16)"><rect x="0" y="6" width="22" height="18" rx="3" fill="#c27a43"/><rect x="-3" y="4" width="28" height="4" rx="2" fill="#a2622f"/><path d="M8 0h6" stroke="#7a4a24" stroke-width="3"/></g>
      <g transform="translate(72 22)"><ellipse cx="10" cy="22" rx="14" ry="5" fill="#a2622f"/><path d="M-4 22q14 14 28 0z" fill="#c27a43"/></g>
    </g>
    <g transform="translate(300 18)">
      <path d="M20 0v108" stroke="#c9a45a" stroke-width="2"/>
      ${[8, 22, 36, 50, 64, 78, 92].map((y, i) => `<path d="M20 ${y}q${i % 2 ? 14 : -14} 4 ${i % 2 ? 6 : -6} 16" stroke="#d7382b" stroke-width="7" stroke-linecap="round" fill="none"/>`).join("")}
      <path d="M20 108l-5 8h10z" fill="#c9a45a"/>
    </g>
    <g transform="translate(345 30)"><circle cx="20" cy="20" r="18" fill="#f4f1e8" stroke="#7a5233" stroke-width="3"/><path d="M20 8v12l8 5" stroke="#2b2b2b" stroke-width="2.4" stroke-linecap="round" fill="none"/></g>
    <rect y="148" width="400" height="22" fill="url(#kw-tile)"/>
  `, "wall");

  // ---------- Animals ----------
  const cat = () => svg("0 0 120 80", `
    <g class="cat-body">
      <path class="cat-tail" d="M18 40q-16-6-12-26" stroke="#e08a3c" stroke-width="7" fill="none" stroke-linecap="round"/>
      <ellipse cx="52" cy="44" rx="34" ry="17" fill="#f09a48"/>
      <path d="M30 34q8-6 16 0M46 32q8-6 16 0M62 34q8-6 14 0" stroke="#d07428" stroke-width="3" fill="none"/>
      <g class="leg l1"><rect x="26" y="52" width="8" height="22" rx="4" fill="#e08a3c"/></g>
      <g class="leg l2"><rect x="40" y="52" width="8" height="22" rx="4" fill="#f09a48"/></g>
      <g class="leg l3"><rect x="62" y="52" width="8" height="22" rx="4" fill="#e08a3c"/></g>
      <g class="leg l4"><rect x="74" y="52" width="8" height="22" rx="4" fill="#f09a48"/></g>
      <g transform="translate(78 14)">
        <path d="M4 10L8 -6 16 6zM22 6L30 -6 32 12z" fill="#e08a3c"/>
        <circle cx="18" cy="16" r="15" fill="#f09a48"/>
        <circle cx="13" cy="14" r="2.4" fill="#2b2b2b"/><circle cx="24" cy="14" r="2.4" fill="#2b2b2b"/>
        <path d="M17 19l2 2 2-2" fill="#d7382b"/>
        <path d="M6 20h-8M6 23l-8 3M30 20h8M30 23l8 3" stroke="#7a4a24" stroke-width="1"/>
      </g>
    </g>`, "cat");
  const parrot = () => svg("0 0 80 80", `
    <g class="parrot-body">
      <path d="M34 54l-6 22 8-4 4 6 2-24z" fill="#2f6fa3"/>
      <ellipse cx="40" cy="40" rx="15" ry="20" fill="#3aa856"/>
      <path class="wing" d="M30 34q-24 0-24 22q14-4 26-10z" fill="#2c8a45"/>
      <path class="wing w2" d="M50 34q24 0 24 22q-14-4-26-10z" fill="#2c8a45"/>
      <circle cx="40" cy="20" r="12" fill="#d7382b"/>
      <circle cx="44" cy="17" r="3" fill="#fff"/><circle cx="45" cy="17" r="1.5" fill="#2b2b2b"/>
      <path d="M50 20q8 2 4 10q-3-4-6-4z" fill="#f2b632"/>
      <path d="M34 58l-3 8M46 58l3 8" stroke="#7a5233" stroke-width="2"/>
    </g>`, "parrot");

  // ---------- Meal placeholder: a plate with blobs coloured by what is on it ----------
  const BLOB = { meat: "#c9564a", fish: "#e8907a", tofu: "#efe3c4", cheese: "#f5cf55", potato: "#e3b46b", fries: "#f2c14e", pasta: "#f0c24b", noodle: "#efe0b8",
    bread: "#d49a52", cracker: "#e8c98e", grain: "#e3c98c", veg: "#5f9a46", herb: "#4f9a46", fruit: "#f2994a", sauce: "#d7382b", pickle: "#8aaa45", yoghurt: "#f7f3ea", milk: "#f7f3ea", cream: "#fbf6e9", cereal: "#f2c14e", spread: "#d7382b", dessert: "#f2d59a" };
  function placeholder(meal, byId) {
    const cats = [];
    for (const ing of (meal && meal.ingredients) || []) {
      const f = byId.get(ing.id);
      if (f && BLOB[f.cat] && !cats.includes(f.cat)) cats.push(f.cat);
    }
    const seed = [...String(meal && meal.title || "")].reduce((s, c) => (s * 31 + c.charCodeAt(0)) >>> 0, 7);
    const pos = [[-34, -20], [26, -26], [-8, 26], [36, 18], [-40, 22], [4, -2]];
    const blobs = cats.slice(0, 6).map((c, i) => {
      const [x, y] = pos[(i + seed) % pos.length];
      const r = 24 - i * 2;
      return `<ellipse cx="${200 + x}" cy="${150 + y}" rx="${r + 4}" ry="${r}" fill="${BLOB[c]}" transform="rotate(${(seed + i * 47) % 180} ${200 + x} ${150 + y})"/>`;
    }).join("");
    const type = meal && meal.mealType;
    const motif = type === "breakfast" ? `<circle cx="330" cy="56" r="22" fill="#ffd26a"/><g stroke="#ffd26a" stroke-width="4" stroke-linecap="round">${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path d="M${330 + 30 * Math.cos(a * Math.PI / 180)} ${56 + 30 * Math.sin(a * Math.PI / 180)}l${8 * Math.cos(a * Math.PI / 180)} ${8 * Math.sin(a * Math.PI / 180)}"/>`).join("")}</g>`
      : type === "dinner" ? `<rect x="318" y="40" width="12" height="50" rx="3" fill="#f4f1e8"/><path d="M324 22q8 10 0 16q-8-6 0-16z" fill="#f2b632"/>`
      : type === "snack" ? `<circle cx="66" cy="62" r="14" fill="#f5b7c5"/><circle cx="88" cy="52" r="10" fill="#9fd0ea"/>`
      : `<path d="M320 40l20 50M352 40l-20 50" stroke="#7a5233" stroke-width="5" stroke-linecap="round"/>`;
    return svg("0 0 400 300", `
      <rect x="-200" width="800" height="300" fill="var(--card-bg)"/>
      <path d="M-200 230h800v70H-200z" fill="var(--table)"/>
      <path d="M-200 238h800" stroke="#fff" stroke-opacity=".35" stroke-width="10" stroke-dasharray="20 20"/>
      ${motif}
      <ellipse cx="200" cy="172" rx="128" ry="54" fill="#000" opacity=".12"/>
      <ellipse cx="200" cy="158" rx="126" ry="56" fill="#fff"/>
      <ellipse cx="200" cy="156" rx="96" ry="40" fill="#f3efe6"/>
      <g transform="translate(0 -6) scale(1 .62) translate(0 96)">${blobs || `<circle cx="200" cy="150" r="30" fill="#e3c98c"/>`}</g>
      <path d="M58 120v80M50 120v24q8 8 16 0v-24" stroke="#9aa7b0" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M344 118q12 30 0 50v34" stroke="#9aa7b0" stroke-width="4" fill="none" stroke-linecap="round"/>
    `, "ph").replace("<svg ", '<svg preserveAspectRatio="xMidYMid slice" ');
  }

  const api = { foodIcon, toolIcon, toolSprite, ui, kitchenWall, cat, parrot, placeholder };
  root.FodmapArt = api;
})(typeof window !== "undefined" ? window : globalThis);
