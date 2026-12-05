/* Fixed catalogues shared by the validator and the app. Plain data, no logic. */
(function (root) {
  const TOOLS = [
    // id, name, icon key, place: where it is drawn in the kitchen
    ["hob", "Hob (stovetop)", "hob"],
    ["oven", "Oven", "oven"],
    ["microwave", "Microwave", "microwave"],
    ["airfryer", "Airfryer", "airfryer"],
    ["grill", "Grill (oven grill or griddle pan)", "grill"],
    ["toaster", "Toaster", "toaster"],
    ["kettle", "Kettle", "kettle"],
    ["frying_pan", "Frying pan", "pan"],
    ["saucepan", "Saucepan", "saucepan"],
    ["stockpot", "Large pot", "pot"],
    ["wok", "Wok", "wok"],
    ["casserole", "Casserole / Dutch oven", "casserole"],
    ["baking_tray", "Baking tray", "tray"],
    ["oven_dish", "Oven dish", "ovendish"],
    ["cake_tin", "Cake or loaf tin", "tin"],
    ["muffin_tin", "Muffin tin", "muffin"],
    ["pizza_stone", "Pizza stone", "stone"],
    ["blender", "Blender", "blender"],
    ["stick_blender", "Stick blender", "stickblender"],
    ["food_processor", "Food processor", "processor"],
    ["mixer", "Hand or stand mixer", "mixer"],
    ["whisk", "Whisk", "whisk"],
    ["grater", "Grater", "grater"],
    ["peeler", "Peeler", "peeler"],
    ["sieve", "Sieve or colander", "sieve"],
    ["mixing_bowl", "Mixing bowl", "bowl"],
    ["measuring_jug", "Measuring jug", "jug"],
    ["kitchen_scale", "Kitchen scale", "scale"],
    ["rolling_pin", "Rolling pin", "rollingpin"],
    ["steamer", "Steamer basket", "steamer"],
    ["slow_cooker", "Slow cooker", "slowcooker"],
    ["pressure_cooker", "Pressure cooker", "pressure"],
    ["waffle_iron", "Waffle iron", "waffle"],
    ["sandwich_maker", "Sandwich toaster", "sandwich"],
    ["mortar", "Mortar and pestle", "mortar"],
    ["thermometer", "Meat thermometer", "thermo"],
    ["skewers", "Skewers", "skewer"],
    ["baking_paper", "Baking paper", "paper"],
    ["foil", "Aluminium foil", "foil"],
    ["cling_film", "Cling film or food bag", "film"],
  ].map(([id, name, icon]) => ({ id, name, icon }));

  const MEAL_TYPES = ["breakfast", "lunch", "dinner", "snack"];
  const SEASONS = ["spring", "summer", "autumn", "winter"];
  const UNITS = ["g", "ml", "pcs", "slice", "tsp", "tbsp", "pinch"];
  // Sane per-serving maximum per unit. Anything above is treated as an error in the AI output.
  const UNIT_MAX = { g: 800, ml: 800, pcs: 12, slice: 6, tsp: 8, tbsp: 8, pinch: 4 };
  // Words that are not food names, even though they contain food words (tool names and similar).
  const NEUTRAL_PHRASES = [
    "rice cooker", "bread knife", "bread tin", "loaf tin", "cake tin", "muffin tin", "pizza stone", "pizza cutter",
    "pepper mill", "salt mill", "egg timer", "pastry brush", "cookie cutter", "baking paper", "baking tray", "oven dish",
    "ice cube tray", "salad spinner", "salad bowl", "soup bowl", "sandwich toaster", "sandwich maker", "waffle iron",
    "pressure cooker", "slow cooker", "frying pan", "stick blender", "food processor", "measuring jug", "kitchen scale",
    "rolling pin", "steamer basket", "meat thermometer", "cling film", "food bag", "aluminium foil", "mortar and pestle",
    "dutch oven", "large pot", "hand mixer", "stand mixer", "tea towel", "kitchen paper", "fish slice", "fish spatula",
    "golden brown", "lightly golden", "cream colored", "creamy", "butterfly", "sugar thermometer", "season to taste",
  ];
  const api = { TOOLS, MEAL_TYPES, SEASONS, UNITS, UNIT_MAX, NEUTRAL_PHRASES };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.FodmapCatalog = api;
})(typeof window !== "undefined" ? window : globalThis);
