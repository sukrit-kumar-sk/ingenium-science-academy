# Ingenium Science Academy — Shared Illustration Style Prompt

> Single source of truth for generating cohesive illustrations with Nano Banana (Gemini image generation) across the Ingenium Science Academy website. Follows `DESIGN.md` §3 (Color System) and §6 (Backgrounds & Imagery).

---

## 1. Master Style Block (Prepend/Append to Every Prompt)

Use this exact art-direction block for **every** subject illustration, astronaut character, login scene, and hero fallback so every image looks like it came from one studio set:

```text
Style: Stylized 3D glossy isometric/floating diorama icon illustration in a modern "NASA mission control for young scientists" aesthetic. Smooth rounded friendly shapes, tactile frosted glass, satin ceramic, brushed gold metal, and luminous translucent holographic accents. Soft three-point studio lighting with warm gold (#F5B935) rim light and crisp electric cyan (#38D6F5) bounce glow, plus subtle violet (#7C5CFF) atmospheric edge sheen. Professional and polished enough to delight parents, exciting and imaginative for kids in grades K-8.

Composition: Single centered floating hero object/vignette with generous clean margin around all edges (no cropped parts touching the frame border), floating slightly in zero gravity with 3-5 tiny floating golden/cyan starlight sparkles.

Background: Pure uniform solid deep space navy (#060B1F) backdrop with zero floor plane, zero drop-shadow box, and zero harsh edge vignette so the subject can be cleanly isolated onto transparent WebP or blended seamlessly onto #060B1F dark glass cards.

Strict negative constraints: Strictly NO text, NO letters, NO numbers, NO labels, NO logos, NO watermarks, NO UI chrome, NO borders, NO white background, NO photorealistic human faces.
```

---

## 2. Color & Accent Rules

| Role | Hex | Usage in Illustrations |
|---|---|---|
| Base backdrop / shadows | `#060B1F` / `#0A1230` | Pure solid backdrop (`#060B1F`) and deep navy metallic shadows |
| Primary highlight | `#F5B935` / `#FFCB5C` | Warm brushed gold hardware, glowing cores, rims, starlight accents |
| Secondary highlight | `#38D6F5` | Electric cyan energy rings, glass reflections, holographic glow |
| Subtle atmospheric glow | `#7C5CFF` | Soft violet edge rim / nebula tint (subtle accent only) |
| Subject — Biology / Medicine | `#34D399` | Emerald translucent bioluminescent glow |
| Subject — Chemistry / Materials | `#C084FC` | Luminous purple crystal & beaker liquid glow |
| Subject — Physics / Robotics | `#38D6F5` | Electric cyan force fields, light prisms, circuit cores |
| Subject — Earth / Climate | `#F59E0B` | Warm amber geological crystals & solar highlights |
| Subject — Astronomy / Space | `#818CF8` | Deep cosmic indigo optical lenses, rings, and starlight |

---

## 3. Prompt Assembly Template

Combine the subject description + accent palette + master style block:

```text
Subject: [Specific floating 3D object/character description, 1-2 crisp sentences].
Primary subject accent color: [Subject Hex + color name], paired with brushed gold (#F5B935) and electric cyan (#38D6F5) highlights.
[Paste Master Style Block from Section 1]
```

### Example Prompt (Chemistry)
```text
Subject: Two playful floating glossy glass Erlenmeyer lab flasks with softly bubbling luminous purple liquid and three glowing orbiting molecular bond spheres rising gently above the flasks.
Primary subject accent color: Luminous purple (#C084FC), paired with brushed gold (#F5B935) and electric cyan (#38D6F5) highlights.
Style: Stylized 3D glossy isometric/floating diorama icon illustration in a modern "NASA mission control for young scientists" aesthetic...
```

---

## 4. Export & Optimization Spec (All Assets)

- **Format:** Optimized **WebP** (`.webp`)
- **Transparency:** Prefer clean alpha transparency (edge-feathered removal of the `#060B1F` backdrop with zero white/grey halo fringes); if a scene uses atmospheric glow (such as `login-explorer.webp`), feather smoothly into exact `#060B1F` with zero rectangular edge seams.
- **Target dimensions:**
  - Subject illustrations (`public/images/subjects/*.webp`): `768x768` or `800x800` (1:1 square)
  - Astronaut & hero fallback (`public/images/illustrations/*.webp`): `768x768` or `800x800` (`login-explorer.webp` may be `960x720` or `800x800`)
  - Logo concepts (`public/images/logo-concepts/*.webp`): `768x768` or `800x800`
- **File size budget:** Strictly **< 200 KB** per image (target 40–140 KB at WebP quality 82–88).
- **Quality gate:** Inspect every rendered WebP before committing — regenerate any asset showing garbled text, cropped edges, harsh white boxes, or off-palette colors.

---

## 5. Asset Catalog Mapping

### Subject Illustrations (`public/images/subjects/`)
1. `biology.webp` — Emerald `#34D399` + gold glowing 3D DNA double helix & stylized microscope/leaf
2. `chemistry.webp` — Purple `#C084FC` + cyan bubbling glass Erlenmeyer flasks & glowing molecular bonds
3. `physics.webp` — Electric cyan `#38D6F5` + gold horseshoe magnet, light prism & glowing orbital rings
4. `earth-science.webp` — Amber `#F59E0B` + cyan stylized Earth geological cutaway, glowing crystal geode & mountain
5. `astronomy.webp` — Indigo `#818CF8` + gold sleek space telescope, ringed planet & twinkling stars
6. `medicine-health.webp` — Emerald `#34D399` + cyan glowing holographic heart pulse, stethoscope & biotech capsule
7. `materials-food.webp` — Purple `#C084FC` + gold futuristic molecular crystal lattice, culinary lab sphere & beaker
8. `engineering-robotics.webp` — Cyan `#38D6F5` + gold friendly futuristic lab robot with glowing gears & circuit core
9. `climate-environment.webp` — Amber `#F59E0B` + emerald sleek wind turbine, solar panel & glowing leafy Earth
10. `space-exploration.webp` — Indigo `#818CF8` + gold futuristic rocket launching past a cratered moon & satellite

### Character, Login & Hero Fallback Illustrations (`public/images/illustrations/`)
1. `astronaut-404.webp` — Stylized young astronaut drifting playfully in deep space holding a glowing cyan compass near a small gold ringed planet
2. `astronaut-empty-homework.webp` — Friendly astronaut floating happily with a glowing holographic mission clipboard & gold star
3. `astronaut-empty-badges.webp` — Curious astronaut reaching toward a floating glowing gold hexagon badge in starlight
4. `login-explorer.webp` — Modern space-science lab viewport looking out at glowing planets, holographic atom & floating lab instruments
5. `hero-atom-fallback.webp` — Glossy 3D glowing gold atom-lightbulb hero centerpiece with 3 luminous orbital rings and electric cyan electrons
