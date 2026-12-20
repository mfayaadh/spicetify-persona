// Persona 4 — Spicetify theme script (P4 Golden style)
// - Click the calendar to cycle the wallpaper (Inaba → Rainy Night → Midnight Channel)
//   Profile menu > "Persona 4" lets you pick one directly or turn the wallpaper off
// - Injects the P4 calendar (date, weekday, time of day, weather)
// - Plays a "TV switch-on" flicker when you change pages
// - Easter egg: rainy night at 00:00–00:59 turns on the Midnight Channel static

(function persona4(paletteApplied = false) {
  if (window.__persona4Loaded) return; // never initialise twice

  // Keep this in sync with color.ini [golden]. Apply before waiting for Spotify's UI.
  const GOLDEN = {
    text: "FFF8DC",
    subtext: "D9C88A",
    main: "14120C",
    "main-elevated": "1F1B10",
    highlight: "2B2513",
    "highlight-elevated": "3A3218",
    sidebar: "0E0C07",
    player: "0E0C07",
    card: "1C1A12",
    shadow: "000000",
    "selected-row": "FFE100",
    button: "FFE100",
    "button-active": "FFF06A",
    "button-disabled": "5A5230",
    "tab-active": "2B2513",
    notification: "FFE100",
    "notification-error": "E0303A",
    misc: "7A6A2E",
  };
  const root = document.documentElement;
  if (root && !paletteApplied) {
    for (const [role, hex] of Object.entries(GOLDEN)) setSpiceColor(role, hexToRgb(hex));
    paletteApplied = true;
  }

  const ready =
    window.Spicetify &&
    Spicetify.Platform &&
    Spicetify.Platform.History &&
    Spicetify.Player?.addEventListener &&
    document.querySelector(".Root__main-view");
  if (!ready) {
    setTimeout(() => persona4(paletteApplied), 300);
    return;
  }
  window.__persona4Loaded = true;

  document.body.classList.add("p4-scheme-golden", "p4-style-golden");

  // ---------- Album colors ----------
  const ALBUM_COLORS_KEY = "persona4:album-colors";
  const ACCENT_ROLES = ["button", "button-active", "selected-row", "notification"];
  const albumAccents = new Map();
  let albumColorsOn = false;
  let accentRequest = 0;
  let requestedAccentUri = null;
  try { albumColorsOn = localStorage.getItem(ALBUM_COLORS_KEY) === "on"; } catch (_) {}

  function hexToRgb(hex) {
    return hex.match(/../g).map((channel) => parseInt(channel, 16));
  }

  function setSpiceColor(role, rgb) {
    const hex = rgb.map((channel) => channel.toString(16).padStart(2, "0")).join("");
    root.style.setProperty(`--spice-${role}`, `#${hex}`, "important");
    root.style.setProperty(`--spice-rgb-${role}`, rgb.join(", "), "important");
  }

  function luminance(rgb) {
    const [r, g, b] = rgb.map((value) => {
      const s = value / 255;
      return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  const minAccentLuminance = 4.5 * (luminance(hexToRgb(GOLDEN.main)) + 0.05) - 0.05;

  function readableAccent(hex) {
    if (typeof hex !== "string" || !/^#?[\da-f]{6}$/i.test(hex)) return null;
    const rgb = hexToRgb(hex.replace(/^#/, ""));
    const min = Math.min(...rgb);
    const max = Math.max(...rgb);
    const chroma = (max - min) / 255;
    if (chroma < 0.04) return null;
    let lightness = (min + max) / (2 * 255);
    const saturation = chroma / (1 - Math.abs(2 * lightness - 1));
    if (saturation < 0.18) return null;

    // Raise HSL lightness, keeping hue and saturation fixed. Check the rounded RGB output.
    let accent = rgb;
    while (luminance(accent) < minAccentLuminance) {
      lightness = Math.min(1, lightness + 0.01);
      const lighterChroma = saturation * (1 - Math.abs(2 * lightness - 1));
      accent = rgb.map((channel) => Math.round(255 *
        (lightness + lighterChroma * ((channel - min) / (max - min) - 0.5))));
    }
    return accent;
  }

  function dominantCoverColor(pixels) {
    const bins = 36;
    const histogram = new Float64Array(bins);
    const samples = [];
    for (let i = 0; i < pixels.length; i += 4) {
      const r = pixels[i];
      const g = pixels[i + 1];
      const b = pixels[i + 2];
      const alpha = pixels[i + 3];
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      const chroma = max - min;
      if (!alpha || max < 48 || max + min > 440 || chroma < 32) continue;

      let hue;
      if (max === r) hue = (g - b) / chroma;
      else if (max === g) hue = 2 + (b - r) / chroma;
      else hue = 4 + (r - g) / chroma;
      const bin = (Math.round(hue * bins / 6) + bins) % bins;
      const weight = (chroma / 255) ** 2 * alpha / 255;
      histogram[bin] += weight;
      samples.push({ i, bin, chroma, weight });
    }

    // Smooth across 20° on either side, wrapping at 360°.
    let winner = 0;
    let bestScore = 0;
    for (let bin = 0; bin < bins; bin++) {
      let score = 0;
      for (let offset = -2; offset <= 2; offset++) {
        score += histogram[(bin + offset + bins) % bins] * (1 - Math.abs(offset) / 3);
      }
      if (score > bestScore) {
        bestScore = score;
        winner = bin;
      }
    }
    // Small or muted colours still count; below this it's only JPEG noise on a greyscale cover.
    if (bestScore <= pixels.length / 4 * 0.0015) return null;

    const winningSamples = samples.filter(({ bin }) => {
      const distance = Math.abs(bin - winner);
      return Math.min(distance, bins - distance) <= 2;
    });
    // Average the vivid shades in the winning hue range.
    const minChroma = winningSamples.reduce((max, sample) => Math.max(max, sample.chroma), 0) * 0.7;
    const rgb = [0, 0, 0];
    let total = 0;
    for (const { i, chroma, weight } of winningSamples) {
      if (chroma < minChroma) continue;
      for (let channel = 0; channel < 3; channel++) rgb[channel] += pixels[i + channel] * weight;
      total += weight;
    }
    return rgb.map((sum) => Math.round(sum / total).toString(16).padStart(2, "0")).join("");
  }

  // Black, white and grey covers: light grey for dark art, up to near-white for white art.
  function neutralAccent(pixels) {
    let total = 0;
    for (let i = 0; i < pixels.length; i += 4) total += pixels[i] + pixels[i + 1] + pixels[i + 2];
    const grey = Math.round(156 + 84 * total / (pixels.length / 4 * 765));
    return [grey, grey, grey];
  }

  async function readCoverPixels(url) {
    if (!url) return null;
    try {
      const image = new Image();
      image.crossOrigin = "anonymous";
      const loaded = await new Promise((resolve) => {
        const finish = (loaded) => {
          clearTimeout(timeout);
          image.onload = image.onerror = null;
          resolve(loaded);
        };
        const timeout = setTimeout(() => finish(false), 3000);
        image.onload = () => finish(true);
        image.onerror = () => finish(false);
        image.src = url;
      });
      if (!loaded) return null;

      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 64;
      const context = canvas.getContext("2d");
      if (!context) return null;
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      return context.getImageData(0, 0, canvas.width, canvas.height).data;
    } catch (_) { return null; }
  }

  async function extractAlbumAccent(track) {
    const pixels = await readCoverPixels(track.img);
    if (pixels) {
      return { accent: readableAccent(dominantCoverColor(pixels)) || neutralAccent(pixels), fromCover: true };
    }
    return { accent: await extractPresetAccent(track.uri), fromCover: false };
  }

  async function extractPresetAccent(uri) {
    try {
      if (typeof Spicetify.colorExtractor === "function") {
        const colors = await Spicetify.colorExtractor(uri);
        for (const name of ["VIBRANT", "LIGHT_VIBRANT", "PROMINENT"]) {
          const accent = readableAccent(colors?.[name]);
          if (accent) return accent;
        }
      }
    } catch (_) {}

    // Some Spotify builds only expose the album color through the track entity.
    try {
      const graphql = Spicetify.GraphQL;
      const definition = graphql?.Definitions?.fetchExtractedColorForTrackEntity;
      if (!definition || typeof graphql.Request !== "function") return null;
      const response = await graphql.Request(definition, { uri });
      const coverArt = response?.data?.trackUnion?.albumOfTrack?.coverArt;
      return readableAccent(coverArt?.extractedColors?.colorDark?.hex);
    } catch (_) { return null; }
  }

  async function updateAlbumAccent(track, animate = true) {
    const request = ++accentRequest;
    const uri = track?.uri || null;
    requestedAccentUri = uri;
    let accent = null;
    if (albumColorsOn && uri) {
      const cacheKey = track.albumUri || uri;
      const result = albumAccents.get(cacheKey) || await extractAlbumAccent(track);
      if (request !== accentRequest || uri !== trackInfo()?.uri) return;
      if (result.fromCover) albumAccents.set(cacheKey, result);
      accent = result.accent;
    }
    root.classList.toggle("p4-animate-accent", albumColorsOn && animate);
    const active = accent && accent.map((channel) => Math.round(channel + (255 - channel) * 0.16));
    for (const role of ACCENT_ROLES) {
      setSpiceColor(role, (role === "button-active" ? active : accent) || hexToRgb(GOLDEN[role]));
    }
  }

  if (albumColorsOn) updateAlbumAccent(trackInfo(), false);

  // ---------- What's new ----------
  const THEME_VERSION = "1.4.2";
  const SEEN_VERSION_KEY = "persona4:seen-version";
  const CHANGELOG = [
    {
      version: "1.4.2",
      date: "2026-12-20",
      changes: [
        "Album colors now turn grey or white for black, white and grey covers instead of staying golden.",
        "Covers with small or muted colours, such as a thin green line on black, now use that colour.",
        "The repeat icon stays centred when repeat is on.",
      ],
    },
    {
      version: "1.4.1",
      date: "2026-12-18",
      changes: ["Album colors now match the dominant colour in the cover art."],
    },
    {
      version: "1.4.0",
      date: "2026-12-18",
      changes: [
        "The theme stays golden even when Spicetify hasn't loaded its color scheme.",
        "Turn on Album colors in the Persona 4 menu to match the accent to the current track's artwork.",
        "See what's changed when the theme updates, or reopen the notes from the Persona 4 menu.",
      ],
    },
  ];

  function isNewerVersion(version, seen) {
    const previous = seen.split(".").map(Number);
    const parts = version.split(".").map(Number);
    const firstDifference = parts.findIndex((part, i) => part !== previous[i]);
    return firstDifference >= 0 && parts[firstDifference] > previous[firstDifference];
  }

  function showChangelog(releases = CHANGELOG.slice(0, 3), markSeen = false) {
    if (!releases.length || document.getElementById("p4-whats-new")) return;
    const dialog = document.createElement("dialog");
    dialog.id = "p4-whats-new";
    dialog.setAttribute("aria-labelledby", "p4-whats-new-title");
    dialog.innerHTML =
      '<header><p>What\'s new</p><h2 id="p4-whats-new-title"></h2></header>' +
      '<div class="p4-releases"></div><button type="button" autofocus>Got it</button>';
    dialog.querySelector("h2").textContent = `Persona 4 Golden — v${THEME_VERSION}`;
    const content = dialog.querySelector(".p4-releases");
    for (const { version, date, changes } of releases) {
      const heading = document.createElement("h3");
      heading.textContent = `v${version} · ${date}`;
      const list = document.createElement("ul");
      for (const change of changes) {
        const bullet = document.createElement("li");
        bullet.textContent = change;
        list.appendChild(bullet);
      }
      content.append(heading, list);
    }
    function dismiss() {
      dialog.close();
      dialog.remove();
      if (markSeen) {
        try { localStorage.setItem(SEEN_VERSION_KEY, THEME_VERSION); } catch (_) {}
      }
    }
    dialog.querySelector("button").addEventListener("click", dismiss);
    dialog.addEventListener("keydown", (e) => {
      if (e.key !== "Escape" && e.key !== "Enter") return;
      e.preventDefault();
      e.stopPropagation();
      dismiss();
    });
    dialog.addEventListener("cancel", (e) => {
      e.preventDefault();
      dismiss();
    });
    document.body.appendChild(dialog);
    dialog.showModal();
  }

  let seenVersion = null;
  try { seenVersion = localStorage.getItem(SEEN_VERSION_KEY); } catch (_) {}
  if (seenVersion !== THEME_VERSION) {
    const releases = /^\d+\.\d+\.\d+$/.test(seenVersion)
      ? CHANGELOG.filter(({ version }) => isNewerVersion(version, seenVersion)).slice(0, 3)
      : CHANGELOG.slice(0, 1);
    showChangelog(releases, true);
  }

  // ---------- Wallpaper source ----------
  // A CLI install copies assets/ next to user.css. A Marketplace install
  // only injects user.css, so fall back to the copies on GitHub Pages.
  const REMOTE_ASSETS = "https://mfayaadh.github.io/spicetify-persona/Persona4/assets/";
  const probe = new Image();
  probe.onerror = () => {
    const root = document.documentElement.style;
    for (const k of ["inaba", "rain", "midnight"]) {
      root.setProperty(`--p4-img-${k}`, `url("${REMOTE_ASSETS}p4-bg-${k}.jpg")`);
    }
    // in-game stills live in assets/inaba/<key>.jpg
    for (const { key } of Object.values(INABA_WALLPAPERS).flat()) {
      root.setProperty(`--p4-img-${key}`, `url("${REMOTE_ASSETS}inaba/${key}.jpg")`);
    }
  };
  probe.src = "p4-bg-inaba.jpg";

  // ---------- Wallpapers (files in assets/, tuning in user.css) ----------
  const CALENDAR_WALLPAPERS = [
    { key: "inaba", label: "Inaba After School" },
    { key: "rain", label: "Rainy Night" },
    { key: "midnight", label: "Midnight Channel" },
  ];
  // In-game stills are bundled with the local theme under assets/inaba/.
  // Shared locations keep their existing Revival keys for saved selections.
  const INABA_WALLPAPERS = {
    "Yasogami High": [
      { key: "yasogami-gate", label: "Yasogami High · Gate" },
      { key: "yasogami-classroom-golden", label: "Yasogami High · Classroom" },
      { key: "yasogami-classroom", label: "Yasogami High · Classroom", game: "Revival" },
      { key: "yasogami-hallway", label: "Yasogami High · Hallway" },
      { key: "yasogami-rooftop-golden", label: "Yasogami High · Rooftop" },
      { key: "yasogami-rooftop", label: "Yasogami High · Rooftop", game: "Revival" },
    ],
    "Shopping District": [
      { key: "shopping-district-south", label: "Central Shopping District · South" },
      { key: "shopping-district", label: "Central Shopping District · Street View", game: "Revival" },
      { key: "shopping-district-overcast", label: "Central Shopping District · Overcast", game: "Revival" },
      { key: "shopping-district-north", label: "Central Shopping District · North" },
      { key: "moel-gas-station", label: "Moel Gas Station" },
      { key: "shiroku-marukyu", label: "Shiroku Store & Marukyu Tofu" },
      { key: "daidara-metalworks", label: "Daidara Metalworks" },
      { key: "aiya-golden", label: "Chinese Diner Aiya" },
      { key: "aiya", label: "Chinese Diner Aiya", game: "Revival" },
      { key: "konishi-liquors-golden", label: "Konishi Liquors" },
      { key: "konishi-liquors", label: "Konishi Liquors", game: "Revival" },
      { key: "tatsumi-textiles", label: "Tatsumi Textiles" },
      { key: "tatsuhime-shrine-golden", label: "Tatsuhime Shrine" },
      { key: "tatsuhime-shrine", label: "Tatsuhime Shrine", game: "Revival" },
      { key: "tatsuhime-torii", label: "Tatsuhime Shrine · Approach", game: "Revival" },
      { key: "tatsuhime-festival", label: "Tatsuhime Shrine · Summer Festival" },
    ],
    "Samegawa & Residential": [
      { key: "samegawa-floodplain-golden", label: "Samegawa Flood Plain · Upper Path" },
      { key: "samegawa-floodplain", label: "Samegawa Flood Plain", game: "Revival" },
      { key: "samegawa-riverbank", label: "Samegawa Riverbank · Daytime" },
      { key: "samegawa-rain-golden", label: "Samegawa Riverbank · Rain" },
      { key: "samegawa-rain", label: "Samegawa Riverbank · Rain", game: "Revival" },
      { key: "inaba-gazebo", label: "Inaba · Gazebo" },
      { key: "dojima-residence", label: "Dojima Residence · Exterior" },
      { key: "dojima-dining-room", label: "Dojima Residence · Dining Room" },
    ],
    "Around Inaba": [
      { key: "yasoinaba-station", label: "Yasoinaba Station" },
      { key: "inaba-hospital", label: "Inaba Municipal Hospital · Lobby" },
      { key: "inaba-police", label: "Inaba Police Department · Hallway" },
      { key: "inaba-daycare", label: "Hill Overlooking Town · Daycare" },
      { key: "amagi-inn", label: "Amagi Inn · Tatami Room" },
      { key: "amagi-inn-lobby", label: "Amagi Inn · Lobby" },
      { key: "okina-city-golden", label: "Okina City · Station Plaza" },
      { key: "okina-city", label: "Okina City", game: "Revival" },
      { key: "chagall-cafe", label: "Okina City · Chagall Café" },
      { key: "shichiri-coast", label: "Road to Shichiri Beach" },
    ],
    "Junes & TV World": [
      { key: "junes-exterior", label: "Junes · Rooftop Storefront" },
      { key: "junes-food-court", label: "Junes · Food Court" },
      { key: "junes-electronics", label: "Junes · Electronics Floor" },
      { key: "tv-world-entrance-golden", label: "TV World · Entrance" },
      { key: "tv-world-entrance", label: "TV World · Entrance", game: "Revival" },
    ],
  };
  const inabaWallpapers = Object.values(INABA_WALLPAPERS).flat().map(({ key, label, game = "Golden" }) => ({
    key, label: `${label} (${game})`, game,
  }));
  const WALLPAPERS = [...CALENDAR_WALLPAPERS, ...inabaWallpapers];
  const WALL_KEY = "persona4:wallpaper";
  const TV_KEY = "persona4:tv";
  let tvOn = true;
  try { tvOn = localStorage.getItem(TV_KEY) !== "off"; } catch (_) {}
  document.body.classList.toggle("p4-tv", tvOn);
  const TR_KEY = "persona4:transition";
  let trOn = true;
  try { trOn = localStorage.getItem(TR_KEY) !== "off"; } catch (_) {}
  const BG_KEY = "persona4:background";
  const menuItems = {};

  let wall = "inaba";
  let bgOn = true;
  try {
    const saved = localStorage.getItem(WALL_KEY);
    if (WALLPAPERS.some((w) => w.key === saved)) wall = saved;
    bgOn = localStorage.getItem(BG_KEY) !== "off";
    localStorage.removeItem("persona4:scheme"); // left over from the old scheme switcher
  } catch (_) {}

  function notify(msg) {
    if (Spicetify.showNotification) Spicetify.showNotification(msg);
  }

  function refreshMenu() {
    for (const w of WALLPAPERS) if (menuItems[w.key]) menuItems[w.key].setState(bgOn && w.key === wall);
    if (menuItems.__off) menuItems.__off.setState(!bgOn);
  }

  function setWallpaper(key, showNote, enabled = true) {
    const body = document.body.classList;
    WALLPAPERS.forEach((w) => body.remove(`p4-wall-${w.key}`));
    body.add(`p4-wall-${key}`);
    body.toggle("p4-bg", enabled);
    wall = key;
    bgOn = enabled;
    try {
      localStorage.setItem(WALL_KEY, key);
      localStorage.setItem(BG_KEY, bgOn ? "on" : "off");
    } catch (_) {}
    refreshMenu();
    if (showNote) notify(`Background — ${WALLPAPERS.find((w) => w.key === key).label}`);
  }

  function setBackgroundOff() {
    document.body.classList.remove("p4-bg");
    bgOn = false;
    try { localStorage.setItem(BG_KEY, "off"); } catch (_) {}
    refreshMenu();
    notify("Background OFF");
  }

  // Read the wallpaper that is actually on screen, not a cached value.
  function currentWallpaper() {
    const found = WALLPAPERS.find((w) => document.body.classList.contains(`p4-wall-${w.key}`));
    return found ? found.key : wall;
  }

  function nextWallpaper() {
    const cur = currentWallpaper();
    if (!document.body.classList.contains("p4-bg")) return setWallpaper(cur, true);
    const i = CALENDAR_WALLPAPERS.findIndex((w) => w.key === cur);
    setWallpaper(CALENDAR_WALLPAPERS[(i + 1) % CALENDAR_WALLPAPERS.length].key, true);
  }

  setWallpaper(wall, false, bgOn);

  // Profile menu (avatar, top right) > Persona 4 > wallpapers / Background off
  if (Spicetify.Menu && Spicetify.Menu.SubMenu) {
    for (const { key, label } of WALLPAPERS) {
      menuItems[key] = new Spicetify.Menu.Item(label, false, () => setWallpaper(key, true));
    }
    menuItems.__off = new Spicetify.Menu.Item("Background off", false, setBackgroundOff);
    menuItems.__tr = new Spicetify.Menu.Item("Song transition", trOn, () => {
      trOn = !trOn;
      try { localStorage.setItem(TR_KEY, trOn ? "on" : "off"); } catch (_) {}
      menuItems.__tr.setState(trOn);
      notify(`Song transition ${trOn ? "ON" : "OFF"}`);
    });
    menuItems.__tv = new Spicetify.Menu.Item("TV frame", tvOn, () => {
      tvOn = !tvOn;
      document.body.classList.toggle("p4-tv", tvOn);
      try { localStorage.setItem(TV_KEY, tvOn ? "on" : "off"); } catch (_) {}
      menuItems.__tv.setState(tvOn);
      notify(`TV frame ${tvOn ? "ON" : "OFF"}`);
    });
    menuItems.__album = new Spicetify.Menu.Item("Album colors", albumColorsOn, () => {
      albumColorsOn = !albumColorsOn;
      try { localStorage.setItem(ALBUM_COLORS_KEY, albumColorsOn ? "on" : "off"); } catch (_) {}
      menuItems.__album.setState(albumColorsOn);
      updateAlbumAccent(trackInfo());
    });
    menuItems.__notes = new Spicetify.Menu.Item("What's new", false, () => showChangelog());
    const items = CALENDAR_WALLPAPERS.map(({ key }) => menuItems[key]);
    if (Spicetify.ContextMenuV2) {
      const areas = Object.entries(INABA_WALLPAPERS).map(([area, wallpapers]) =>
        new Spicetify.Menu.SubMenu(area, wallpapers.map(({ key }) => menuItems[key])));
      items.push(new Spicetify.Menu.SubMenu("Inaba (in-game)", areas));
    } else {
      // Older menu wrappers support a single submenu level.
      for (const edition of ["Golden", "Revival"]) {
        const scenes = inabaWallpapers.filter(({ game }) => game === edition).map(({ key }) => menuItems[key]);
        new Spicetify.Menu.SubMenu(`Inaba (${edition})`, scenes).register();
      }
    }
    items.push(menuItems.__off, menuItems.__tr, menuItems.__tv, menuItems.__album, menuItems.__notes);
    new Spicetify.Menu.SubMenu("Persona 4", items).register();
    refreshMenu();
  }

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- Calendar ----------
  const DAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
  const WEATHER = [
    { name: "Sunny", icon: '<circle cx="12" cy="12" r="4.5" fill="currentColor"/><g stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 1.5v3M12 19.5v3M1.5 12h3M19.5 12h3M4.6 4.6l2.1 2.1M17.3 17.3l2.1 2.1M4.6 19.4l2.1-2.1M17.3 6.7l2.1-2.1"/></g>' },
    { name: "Cloudy", icon: '<path fill="currentColor" d="M7 19a5 5 0 0 1-.6-9.96A6.5 6.5 0 0 1 18.8 10.1 4.5 4.5 0 0 1 18 19z"/>' },
    { name: "Rain", icon: '<path fill="currentColor" d="M12 2C6.5 2 2.5 6 2 11h20c-.5-5-4.5-9-10-9z"/><path d="M12 11v8a2.5 2.5 0 0 1-5 0" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>' },
    { name: "Fog", icon: '<g stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M3 7h14M6 12h15M3 17h13"/></g>' },
  ];

  function timeOfDay(h) {
    if (h >= 5 && h < 8) return "Early Morning";
    if (h >= 8 && h < 11) return "Morning";
    if (h >= 11 && h < 13) return "Lunchtime";
    if (h >= 13 && h < 15) return "Afternoon";
    if (h >= 15 && h < 18) return "After School";
    if (h >= 18 && h < 23) return "Evening";
    return "Late Night";
  }

  // Same weather all day, different per date (deterministic hash).
  function weatherFor(d) {
    let x = d.getFullYear() * 372 + d.getMonth() * 31 + d.getDate();
    x = ((x * 2654435761) >>> 0) % 100;
    if (x < 50) return WEATHER[0];
    if (x < 75) return WEATHER[1];
    if (x < 93) return WEATHER[2];
    return WEATHER[3];
  }

  const cal = document.createElement("div");
  cal.id = "p4-calendar";
  cal.innerHTML =
    '<span class="p4-date"></span>' +
    '<span class="p4-meta"><span class="p4-day"></span><span class="p4-time"></span></span>' +
    '<span class="p4-weather"></span>';
  cal.addEventListener("click", nextWallpaper);

  function mountCalendar() {
    if (document.getElementById("p4-calendar")) return;
    // Right side of the top bar, left of the bell / friends / avatar buttons.
    // (Placing it directly in .Root__globalNav puts it under the centred search box.)
    const right = document.querySelector(".main-globalNav-contentRight");
    if (right) {
      cal.classList.remove("p4-floating");
      right.prepend(cal);
    } else {
      cal.classList.add("p4-floating");
      document.body.appendChild(cal);
    }
  }

  function updateCalendar() {
    const now = new Date();
    const day = now.getDay();
    const w = weatherFor(now);
    cal.querySelector(".p4-date").textContent = `${now.getMonth() + 1}/${now.getDate()}`;
    const dayEl = cal.querySelector(".p4-day");
    dayEl.textContent = DAYS[day];
    dayEl.className = "p4-day" + (day === 6 ? " sat" : day === 0 ? " sun" : "");
    cal.querySelector(".p4-time").textContent = timeOfDay(now.getHours());
    cal.querySelector(".p4-weather").innerHTML = `<svg viewBox="0 0 24 24" width="20" height="20" aria-label="${w.name}">${w.icon}</svg>`;
    cal.title = `${w.name} — ${timeOfDay(now.getHours())}\nKlik untuk ganti background`;

    const midnightChannel = w.name === "Rain" && now.getHours() === 0;
    document.body.classList.toggle("p4-midnight-channel", midnightChannel);
    mountCalendar();
  }

  updateCalendar();
  setInterval(updateCalendar, 30 * 1000);

  // Spotify re-renders the top bar sometimes; put the calendar back if removed.
  setInterval(mountCalendar, 3000);

  // ---------- Now playing bar as a P4 dialog box ----------
  function trackInfo() {
    try {
      const item = Spicetify.Player.data.item;
      const m = item.metadata || {};
      let img = m.image_xlarge_url || m.image_large_url || m.image_url || "";
      if (img.startsWith("spotify:image:")) img = "https://i.scdn.co/image/" + img.slice(14);
      return { uri: item.uri, albumUri: m.album_uri, title: m.title || item.name || "", artist: m.artist_name || "", img };
    } catch (_) {
      return null;
    }
  }

  const nameplate = document.createElement("div");
  nameplate.id = "p4-nameplate";

  // Major Arcana plus the two P4 additions (Aeon, Jester)
  const ARCANA = [
    ["0", "FOOL"], ["I", "MAGICIAN"], ["II", "PRIESTESS"], ["III", "EMPRESS"], ["IV", "EMPEROR"],
    ["V", "HIEROPHANT"], ["VI", "LOVERS"], ["VII", "CHARIOT"], ["VIII", "JUSTICE"], ["IX", "HERMIT"],
    ["X", "FORTUNE"], ["XI", "STRENGTH"], ["XII", "HANGED MAN"], ["XIII", "DEATH"], ["XIV", "TEMPERANCE"],
    ["XV", "DEVIL"], ["XVI", "TOWER"], ["XVII", "STAR"], ["XVIII", "MOON"], ["XIX", "SUN"],
    ["XX", "JUDGEMENT"], ["XXI", "WORLD"], ["XXII", "AEON"], ["?", "JESTER"],
  ];
  function arcanaFor(uri) {
    let h = 2166136261;
    for (let i = 0; i < uri.length; i++) h = Math.imul(h ^ uri.charCodeAt(i), 16777619);
    return ARCANA[(h >>> 0) % ARCANA.length];
  }

  const portrait = document.createElement("button");
  portrait.id = "p4-portrait";
  portrait.title = "Now Playing";
  portrait.innerHTML = '<span class="p4-arc-num"></span><span class="p4-arc-art"></span><span class="p4-arc-name"></span>';
  // the flip animation's fill would otherwise pin the transform and block the hover lift
  portrait.addEventListener("animationend", (e) => {
    if (e.animationName === "p4-card-flip") portrait.classList.remove("p4-enter");
  });
  portrait.addEventListener("click", () => {
    const btn = document.querySelector(".main-nowPlayingWidget-coverArtButton");
    if (btn) btn.click();
  });


  function mountDialog() {
    const box = document.querySelector(".main-nowPlayingBar-container");
    if (!box) return;
    for (const el of [nameplate, portrait]) if (el.parentElement !== box) box.appendChild(el);
  }

  function restart(el, cls) {
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
  }

  let lastUri = null;
  function updateDialog(animate) {
    const t = trackInfo();
    mountDialog();
    nameplate.style.display = t && t.artist ? "" : "none";
    if (!t) return;
    nameplate.textContent = t.artist || "???";
    portrait.querySelector(".p4-arc-art").style.backgroundImage = t.img ? `url("${t.img}")` : "";
    const [num, name] = arcanaFor(t.uri || t.title);
    portrait.querySelector(".p4-arc-num").textContent = num;
    portrait.querySelector(".p4-arc-name").textContent = name;
    portrait.title = `${name} — Now Playing`;
    if (animate && !reduceMotion) {
      restart(nameplate, "p4-pop");
      restart(portrait, "p4-enter");
      const text = document.querySelector(".main-nowPlayingWidget-nowPlaying > div:nth-child(2)");
      if (text) restart(text, "p4-typing");
    }
  }

  // ---------- Song change: P4 "next day" banner ----------
  const banner = document.createElement("div");
  banner.id = "p4-transition";
  banner.innerHTML =
    '<div class="p4-tr-badge"><b>&#9835;</b><small>NEXT</small></div>' +
    '<div class="p4-tr-text"><div class="p4-tr-label">NOW PLAYING</div>' +
    '<div class="p4-tr-title"></div><div class="p4-tr-artist"></div></div>';
  document.body.appendChild(banner);

  function showBanner(t) {
    if (!trOn || reduceMotion || document.hidden) return;
    banner.querySelector(".p4-tr-title").textContent = t.title;
    banner.querySelector(".p4-tr-artist").textContent = t.artist;
    restart(banner, "p4-show");
  }
  banner.addEventListener("animationend", (e) => {
    if (e.target === banner) banner.classList.remove("p4-show");
  });

  const startedAt = Date.now();
  Spicetify.Player.addEventListener("songchange", () => {
    accentRequest++; // discard any extraction from before the song change
    // metadata can lag a moment behind the event
    setTimeout(() => {
      const t = trackInfo();
      if (albumColorsOn) updateAlbumAccent(t);
      if (!t || t.uri === lastUri) return;
      lastUri = t.uri;
      updateDialog(true);
      if (Date.now() - startedAt > 4000) showBanner(t);
    }, 150);
  });

  lastUri = (trackInfo() || {}).uri || null;
  updateDialog(false);
  // React re-renders the bar now and then; put our pieces back.
  // Player data is often not ready at start-up, so keep filling until it is.
  setInterval(() => {
    mountDialog();
    const t = trackInfo();
    const uri = t?.uri || null;
    if (albumColorsOn && uri !== requestedAccentUri) updateAlbumAccent(t);
    if (t && (!nameplate.textContent || nameplate.textContent === "???" || t.uri !== lastUri)) {
      lastUri = t.uri;
      updateDialog(false);
    }
  }, 1000);

  // ---------- Main view as a CRT television ----------
  const tvCh = document.createElement("div");
  tvCh.id = "p4-tv-ch";
  tvCh.innerHTML = '<span class="p4-ch-text"></span><span class="p4-onair">ON AIR</span>';

  const tvChin = document.createElement("div");
  tvChin.id = "p4-tv-chin";
  tvChin.innerHTML =
    '<div class="p4-knobs"><span class="p4-knob"></span><span class="p4-knob"></span><span class="p4-led"></span></div>' +
    '<div class="p4-tv-nav">' +
    '<button class="p4-tv-btn" data-nav="back" aria-label="Go back" data-label="BACK"><svg viewBox="0 0 16 16"><path d="M10.6 1.4 3.4 8l7.2 6.6 2.1-2.3L8 8l4.7-4.3z"/></svg></button>' +
    '<button class="p4-tv-btn" data-nav="forward" aria-label="Go forward" data-label="FWD"><svg viewBox="0 0 16 16"><path d="M5.4 1.4 12.6 8l-7.2 6.6-2.1-2.3L8 8 3.3 3.7z"/></svg></button>' +
    '<button class="p4-tv-btn" data-nav="home" aria-label="Home" data-label="HOME"><svg viewBox="0 0 16 16"><path d="M8 .8.6 7.3l1.7 1.9 1-.9V15h3.9v-4.2h1.6V15h3.9V8.3l1 .9 1.7-1.9z"/></svg></button>' +
    '</div>' +
    '<div class="p4-grille"></div><div class="p4-logo">P4G</div>';

  // Back / forward / home live on the TV (the top-bar ones hide while the TV is on).
  const History = Spicetify.Platform.History;
  tvChin.addEventListener("click", (e) => {
    const btn = e.target.closest(".p4-tv-btn");
    if (!btn || btn.disabled) return;
    const nav = btn.dataset.nav;
    if (nav === "back") History.goBack();
    else if (nav === "forward") History.goForward();
    else if (nav === "home") History.push("/");
  });
  function updateNavButtons() {
    const can = (n) => { try { return History.canGo(n); } catch (_) { return true; } };
    tvChin.querySelector('[data-nav="back"]').disabled = !can(-1);
    tvChin.querySelector('[data-nav="forward"]').disabled = !can(1);
  }

  const tvFx = document.createElement("div");
  tvFx.id = "p4-tv-fx";

  // Expanded Now Playing view (big lyrics + track art) gets its own TV set.
  // Its wrapper has a generated class name, so find it by its stable child.
  const npvCh = document.createElement("div");
  npvCh.id = "p4-npv-ch";
  npvCh.innerHTML = '<span>CH 00 · NOW PLAYING</span><span class="p4-onair">ON AIR</span>';
  const npvChin = document.createElement("div");
  npvChin.id = "p4-npv-chin";
  npvChin.innerHTML =
    '<div class="p4-knobs"><span class="p4-knob"></span><span class="p4-knob"></span><span class="p4-led"></span></div>' +
    '<div class="p4-tv-nav">' +
    '<button class="p4-tv-btn" data-nav="close" aria-label="Back" data-label="BACK"><svg viewBox="0 0 16 16"><path d="M10.6 1.4 3.4 8l7.2 6.6 2.1-2.3L8 8l4.7-4.3z"/></svg></button>' +
    '<button class="p4-tv-btn" data-nav="home" aria-label="Home" data-label="HOME"><svg viewBox="0 0 16 16"><path d="M8 .8.6 7.3l1.7 1.9 1-.9V15h3.9v-4.2h1.6V15h3.9V8.3l1 .9 1.7-1.9z"/></svg></button>' +
    '</div>' +
    '<div class="p4-grille"></div><div class="p4-logo">P4G</div>';

  // On this TV, BACK closes the expanded view (back to where you were) and
  // HOME closes it and goes home. Spotify's own close button is the last one
  // in the view's header; its label is localised, so go by position.
  function closeNpv() {
    const wrap = document.querySelector(".p4-npv-tv");
    const btns = wrap && wrap.firstElementChild ? wrap.firstElementChild.querySelectorAll("button") : [];
    if (btns.length) btns[btns.length - 1].click();
  }
  npvChin.addEventListener("click", (e) => {
    const btn = e.target.closest(".p4-tv-btn");
    if (!btn) return;
    closeNpv();
    if (btn.dataset.nav === "home") setTimeout(() => History.push("/"), 50);
  });

  function mountNpvTv() {
    const top = document.querySelector(".Root__top-container");
    const wrap = top && [...top.children].find((c) => c.querySelector(":scope > .main-actionBar-ActionBarContainer"));
    for (const old of document.querySelectorAll(".p4-npv-tv")) if (old !== wrap) old.classList.remove("p4-npv-tv");
    if (!wrap) { npvCh.remove(); npvChin.remove(); return; }
    wrap.classList.add("p4-npv-tv");
    if (npvCh.parentElement !== wrap) wrap.appendChild(npvCh);
    if (npvChin.parentElement !== wrap) wrap.appendChild(npvChin);
    clearCard();
  }

  const CHANNELS = [
    [/^\/$|^\/home/, "HOME"],
    [/^\/search/, "SEARCH"],
    [/^\/collection\/tracks/, "LIKED SONGS"],
    [/^\/playlist\//, "PLAYLIST"],
    [/^\/album\//, "ALBUM"],
    [/^\/artist\//, "ARTIST"],
    [/^\/(show|episode)\//, "PODCAST"],
    [/^\/collection/, "LIBRARY"],
    [/^\/lyrics/, "LYRICS"],
    [/^\/queue/, "QUEUE"],
  ];

  function channelFor(path) {
    const i = CHANNELS.findIndex(([re]) => re.test(path));
    if (i >= 0) return `CH ${String(i + 1).padStart(2, "0")} · ${CHANNELS[i][1]}`;
    const seg = (path.split("/")[1] || "TV").toUpperCase();
    return `CH ${String(CHANNELS.length + 1).padStart(2, "0")} · ${seg}`;
  }

  function mountTv() {
    const view = document.querySelector(".Root__main-view");
    if (view) {
      // free accounts get a banner ad under the page; make it part of the screen
      const ad = [...view.children].find((c) => c.querySelector(':scope iframe[src*="leaderboard"]'));
      for (const old of view.querySelectorAll(".p4-tv-ad")) if (old !== ad) old.classList.remove("p4-tv-ad");
      if (ad) ad.classList.add("p4-tv-ad");
      view.classList.toggle("p4-has-ad", !!ad && ad.offsetHeight > 0);
      if (tvCh.parentElement !== view) view.appendChild(tvCh);
      if (tvChin.parentElement !== view) view.appendChild(tvChin);
      if (tvFx.parentElement !== view) view.appendChild(tvFx);
    }
    clearCard();
  }

  // With the right sidebar closed, the Arcana card pokes up onto the TV chin:
  // keep the chin's buttons and badge out from under it.
  function clearCard() {
    const card = document.getElementById("p4-portrait");
    const c = card && card.getBoundingClientRect();
    for (const chin of [tvChin, npvChin]) {
      const host = chin.parentElement;
      if (!host || !c || !c.width) { chin.style.paddingRight = ""; continue; }
      const h = host.getBoundingClientRect();
      const chinRight = h.right - 30;
      const overlaps = c.left < chinRight && c.right > h.left;
      const pad = overlaps ? Math.round(chinRight - c.left + 10) : 0;
      chin.style.paddingRight = pad > 0 ? pad + "px" : "";
    }
  }

  function updateChannel() {
    const loc = Spicetify.Platform.History.location || {};
    tvCh.querySelector(".p4-ch-text").textContent = channelFor(loc.pathname || "/");
  }

  function updateOnAir() {
    let playing = false;
    try { playing = Spicetify.Player.isPlaying(); } catch (_) {}
    document.body.classList.toggle("p4-playing", !!playing);
  }

  mountTv();
  updateChannel();
  updateOnAir();
  updateNavButtons();
  Spicetify.Platform.History.listen(() => { updateChannel(); updateNavButtons(); });
  Spicetify.Player.addEventListener("onplaypause", updateOnAir);
  window.addEventListener("resize", clearCard);
  setInterval(() => { mountTv(); mountNpvTv(); updateOnAir(); }, 2000);
  // React swaps the expanded view in and out as a direct child of the top container
  (function watchTop() {
    const top = document.querySelector(".Root__top-container");
    if (!top) return setTimeout(watchTop, 500);
    new MutationObserver(mountNpvTv).observe(top, { childList: true });
    mountNpvTv();
  })();

  // ---------- TV switch-on on page change ----------
  if (!reduceMotion) {
    let timer;
    Spicetify.Platform.History.listen(() => {
      const view = document.querySelector(".Root__main-view");
      if (!view) return;
      view.classList.remove("p4-tv-on");
      void view.offsetWidth; // restart animation
      view.classList.add("p4-tv-on");
      clearTimeout(timer);
      timer = setTimeout(() => view.classList.remove("p4-tv-on"), 500);
    });
  }
})();
