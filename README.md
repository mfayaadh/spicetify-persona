# Persona 4 — Spicetify Theme

[Bahasa Indonesia](README.id.md)

![Persona 4 Golden theme preview](preview.png)

> 📖 **[How to use the theme](docs/GUIDE.md)**: album colors, wallpapers, settings, with screenshots.
>
> 💬 Questions or feedback: **[mfayaadhh@gmail.com](mailto:mfayaadhh@gmail.com)** · ☕ Support the theme: **[sociabuzz.com/jimbit](https://sociabuzz.com/jimbit)**

A **Persona 4 Golden** theme for Spotify, built with [Spicetify](https://spicetify.app). Yellow and black, the main view inside a CRT television, the player bar as a P4 dialog box with the album art as an Arcana card, a P4 calendar with time of day and weather, and Inaba wallpapers.

## Quick install

| Platform | Command |
| --- | --- |
| **Marketplace** (any OS) | Spotify → **Marketplace** → **Themes** → search **Persona 4 Golden** → **Install** |
| **Windows** (PowerShell) | `iwr -useb https://raw.githubusercontent.com/mfayaadh/spicetify-persona/main/install.ps1 \| iex` |
| **Linux / macOS** | `git clone https://github.com/mfayaadh/spicetify-persona && cd spicetify-persona && ./install.sh` |

Spicetify must be installed first; see the full guides below.

## Features

**Wallpapers.** Click the calendar in the top bar to cycle through the three P4 Golden wallpapers.

| Wallpaper | File |
| --- | --- |
| Inaba After School (rice fields at sunset) | `assets/p4-bg-inaba.jpg` |
| Rainy Night (rainy street, glowing yellow TV) | `assets/p4-bg-rain.jpg` |
| Midnight Channel (TVs floating in yellow fog, plus TV static) | `assets/p4-bg-midnight.jpg` |

**In-game Inaba.** 45 stills from Persona 4 Golden and Persona 4 Revival, HUD removed and colour-graded to the theme's yellow and black: Yasogami High, the Central Shopping District, Samegawa, Tatsuhime Shrine, Junes, the Dojima house, Amagi Inn, Okina City, the TV World entrance and more. Pick one from the profile menu → **Persona 4**, grouped by area and tagged Golden or Revival. They live in `assets/inaba/`; sources are listed in `assets/inaba/SOURCES.md` and the grade is `tools/grade-inaba.sh`. The calendar cycles only the three wallpapers above.

**Main view as a CRT TV.** Content plays inside a yellow television: rounded screen with thick scanlines, an RGB phosphor mask, darkened bulged-glass corners, a glass reflection, subtle flicker, a rolling refresh band, a static burst when you change channel (page), and page titles with red/cyan colour bleed. The top bezel shows the channel for the current page (`CH 01 · HOME`, `CH 03 · LIKED SONGS`, `CH 04 · PLAYLIST`, …) and an **ON AIR** light while music plays. The chin has two dial knobs, a power LED (green while playing), the **back / forward / home** buttons (the top-bar ones hide while the TV is on) and a P4G badge. The **expanded Now Playing view** (big lyrics and track art) plays on the same kind of TV, as `CH 00 · NOW PLAYING`, with its own BACK (close) and HOME buttons. On free accounts, Spotify's banner ad under the page becomes part of the screen, like a commercial break.

**Player bar as a P4 dialog box.** A thick yellow frame, the artist in a nameplate on the top edge (like the speaker's name), and the track title typed out as the line of dialogue.

**Album art as an Arcana card.** Every track maps to a fixed Arcana (the 22 Major Arcana plus P4's Aeon and Jester). The card flips over on song change, like Shuffle Time. On hover it rises out of the box, glows and shines. Click it to open Now Playing.

**Controls as P4 commands.** Shuffle, back, next and repeat use chunky custom icons in tiles. On hover a tile turns yellow, tilts, and shows its command name. Play/pause is a solid yellow tile, a size up.

**And also:**
- **P4 calendar** in the top bar: `12/10 THU · After School · ☀`. Saturday is blue and Sunday red. The weather is fixed for the day and changes with the date.
- **Song transition**: a striped yellow "NOW PLAYING" banner slides in on every song change, like P4's day change.
- **Sidebar as a P4 menu**: the hovered item lights up yellow with a ▶ cursor.
- **Transparent side panels** show the wallpaper.
- **Easter egg**: if the day's weather is *Rain* and it's between 00:00 and 00:59, the Midnight Channel static comes on.
- All animation is off when the system asks for *reduced motion*.

**Settings in Spotify.** In the profile menu (your avatar), open **Persona 4** to pick a wallpaper or toggle **Background off**, **Song transition**, **TV frame**, and **Album colors**. The theme uses golden accents by default, even if Spicetify skips the color scheme. Turn on **Album colors** to match the accent to the current track's artwork. Choices are saved. Open **What's new** to read the release notes again.

## Install via Marketplace (any OS)

1. Install Spicetify with Marketplace (see the Windows or Linux steps below).
2. In Spotify, open **Marketplace** in the sidebar → **Themes** → search **Persona 4 Golden** → **Install**.

The theme script and wallpapers load from GitHub Pages, so this needs an internet connection. Marketplace installs pick up theme updates the next time Spotify starts.

## Install on Windows

1. Install **Spotify from [spotify.com](https://www.spotify.com/download/)**. The Microsoft Store version cannot be patched. Open it once, log in, then close it.
2. Install Spicetify (and Marketplace) from a normal PowerShell window, **not** as Administrator:
   ```powershell
   iwr -useb https://raw.githubusercontent.com/spicetify/cli/main/install.ps1 | iex
   ```
   Answer **Y** when it offers to install Marketplace.
3. Install the theme:
   ```powershell
   iwr -useb https://raw.githubusercontent.com/mfayaadh/spicetify-persona/main/install.ps1 | iex
   ```
   Or, from a clone: `powershell -ExecutionPolicy Bypass -File .\install.ps1`
4. Spotify restarts with the theme. After a Spotify update, run `spicetify backup apply`.

## Install on Linux

The steps use Arch Linux; other distributions differ only in how you install Spotify and Spicetify.

1. **Install Spotify** (the AUR package is the easiest to patch) and give Spicetify write access:
   ```bash
   yay -S spotify
   sudo chmod a+wr /opt/spotify
   sudo chmod a+wr /opt/spotify/Apps -R
   ```
2. **Install Spicetify:**
   ```bash
   yay -S spicetify-cli
   # or the official installer:
   curl -fsSL https://raw.githubusercontent.com/spicetify/cli/main/install.sh | sh
   ```
3. **Run Spotify once**, log in, wait for Home, then close it. Then run `spicetify` once to create its config.

   For the **Flatpak** Spotify, point Spicetify at it:
   ```bash
   spicetify config spotify_path /var/lib/flatpak/app/com.spotify.Client/x86_64/stable/active/files/extra/share/spotify/
   spicetify config prefs_path ~/.var/app/com.spotify.Client/config/spotify/prefs
   sudo chmod a+wr -R /var/lib/flatpak/app/com.spotify.Client/x86_64/stable/active/files/extra/share/spotify
   ```
4. **Install the theme:**
   ```bash
   git clone https://github.com/mfayaadh/spicetify-persona
   cd spicetify-persona
   ./install.sh
   ```
   Or by hand:
   ```bash
   cp -r Persona4 ~/.config/spicetify/Themes/
   spicetify config current_theme Persona4 color_scheme golden
   spicetify config inject_css 1 replace_colors 1 overwrite_assets 1 inject_theme_js 1
   spicetify backup apply
   ```

### Performance on Linux

Spotify can fall back to software rendering (no GPU) under XWayland, which makes it laggy with or without a theme. Enable the GPU in `~/.config/spotify-flags.conf` (read by the AUR package's `/usr/bin/spotify` launcher):

```
--ignore-gpu-blocklist
--enable-gpu-rasterization
```

Do not add `--ozone-platform=wayland`: with it, the Spotify page hangs blank.

## Customising

- **Your own wallpapers:** replace the files in `Persona4/assets/` (keep the names) and run the installer again.
- **Live editing:** `spicetify watch -s` reloads Spotify whenever `user.css` or `color.ini` in your Spicetify `Themes/Persona4` folder changes.

## Updating the theme

- **Marketplace:** updates itself. Fully close Spotify (also from the system tray) and open it again.
- **Windows installer:** run the install command again.
- **From a clone:** run `git pull`, then the installer again.

The installer replaces the whole `Themes/Persona4` folder, so back up any wallpapers you changed there. To check your version, open **What's new** in the **Persona 4** menu.

## After a Spotify update

Spotify updates remove the Spicetify patch. Run:

```bash
spicetify backup apply
```

If it reports a version error, run `spicetify update` first.

## Uninstall

```bash
spicetify restore
```

## Troubleshooting

| Problem | Fix |
| --- | --- |
| `permission denied` on apply (Linux) | Repeat the `chmod` commands from step 1 |
| Theme doesn't change | Check `current_theme = Persona4` in `spicetify config`, then `spicetify apply` |
| No calendar, Arcana card or TV labels | `spicetify config inject_theme_js 1`, then `spicetify apply` |
| Headings use the default font | Fonts load from Google Fonts; Spotify needs internet at start-up |
| Black screen or Spotify crashes | `spicetify restore`, then `spicetify backup apply` |
| TV scanlines too strong | Lower `0.26` in the `repeating-linear-gradient` of `.main-view-container::after` in `user.css` |
| Laggy on Linux | See **Performance on Linux** |

## Repository layout

```
Persona4/
├── color.ini    # golden palette
├── user.css     # styling
├── theme.js     # calendar, wallpapers, TV, dialog box, Arcana card
└── assets/      # wallpapers (copied into Spotify on apply)
    └── inaba/   # in-game stills + SOURCES.md
tools/grade-inaba.sh  # colour grade for the in-game stills
install.sh       # Linux / macOS installer
install.ps1      # Windows installer
manifest.json    # Spicetify Marketplace entry
preview.png      # preview image
```

## Releasing an update

For every release, bump `THEME_VERSION` in `Persona4/theme.js` and add a `CHANGELOG` entry at the top with the same version, the release date (`YYYY-MM-DD`), and two to five plain-English bullets. Keep older entries in newest-first order. The theme shows up to three unread releases after an update.

After pushing to `main`, run `tools/purge-cdn.sh`. Marketplace loads `user.css` through jsDelivr, which caches `main` for up to 12 hours, while `theme.js` comes from GitHub Pages and updates within minutes. Without the purge, Marketplace users get the new script with the old styles.

## Feedback & support

Found a bug, have an idea, or need help setting it up? Email **[mfayaadhh@gmail.com](mailto:mfayaadhh@gmail.com)** or [open an issue](https://github.com/mfayaadh/spicetify-persona/issues). Screenshots help a lot.

If you enjoy the theme and want to support its development: **[sociabuzz.com/jimbit](https://sociabuzz.com/jimbit)** ☕

## Credits

Persona 4 and Persona 4 Golden are © ATLUS / SEGA. This is an unofficial fan theme with no affiliation. The three calendar wallpapers (Inaba After School, Rainy Night, Midnight Channel) are original AI-generated artwork. The in-game Inaba wallpapers are screenshots from Persona 4 Golden and Persona 4 Revival, © ATLUS / SEGA, used for this non-commercial fan theme; rights holders who want them removed can open an issue.
