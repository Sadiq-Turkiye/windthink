# Home Image Prompts

Generated with the built-in image-generation tool on 2026-09-13. No CLI fallback was used. These scenes illustrate renewable-energy infrastructure and do not represent named WINDTHINK projects.

## Turbine Hero

The two static scenes below are retained from the first Home implementation. The current animated page uses the landscape and isolated rotor documented later in this file.

Saved files: `public/assets/home/turbine-hero-800.webp` and `public/assets/home/turbine-hero-1600.webp`.

```text
Use case: photorealistic-natural. Asset type: full-bleed website home hero background, wide 16:9 landscape photograph-style image, no text or UI. Primary request: a very large white modern wind turbine seen close-up from below, with the rotor hub at about 79 percent across and 38 percent down, tower descending along the right side and three mechanically accurate blades reaching the top and right edges. Keep the left 60 percent of the image almost completely clean white overcast sky, as readable space for a large dark headline to be added in HTML. Thin layers of pale blue-gray hills and distant small wind turbines along only the lowest 15 percent, with subtle natural green vegetation at the bottom. High-key soft daylight, crisp realistic white turbine mechanics, gentle steel-gray shadows, bright quiet white sky without clouds competing with text. The giant turbine is the unmistakable subject, confined mainly to the right 40 percent. Neutral white and steel-blue palette, editorial realism. No people, branding, words, logos, abstract lines, watermarks, overlays, vignette, gradients, frames or UI. Illustrative renewable-energy scene, not a named real project.
```

## Animated Landscape

Saved files: `public/assets/home/motion-landscape-800.webp` and `public/assets/home/motion-landscape-1600.webp`.

```text
Use case: photorealistic-natural. Asset type: high-key 16:9 landscape background for a renewable-energy homepage, single bitmap, not a website mockup. A broad, pale white overcast sky fills the upper 78 percent of the image and is nearly white, leaving clean negative space for typography and a foreground turbine that will be composited separately. Across only the bottom 22 percent are softly layered blue-gray distant hills and a narrow strip of muted green woodland in the foreground, natural daylight, realistic atmospheric perspective. Very understated and clear landscape, neutral white upper field, restrained cool colors. No turbines, solar panels, buildings, people, text, logos, watermarks, decorative lines, or UI. Do not add a foreground object. The horizon must remain low.
```

## Animated Rotor

Saved files: `public/assets/home/motion-rotor-512.webp` and `public/assets/home/motion-rotor-1024.webp`.

The generated image has genuine transparency. Its actual hub is at 50% horizontally and approximately 58.5% vertically, so the CSS rotation origin follows that measured position rather than the center requested in the prompt.

```text
Use case: product-mockup. Asset type: isolated photorealistic wind turbine rotor sprite for a rotating web animation. Generate a square image with a genuinely transparent alpha background. A modern white three-bladed wind turbine rotor, viewed precisely straight-on along its axis, no perspective foreshortening. The exact rotation hub center must be at the exact center of the square canvas, 50 percent across and 50 percent down. Three slender realistically tapered aerodynamic blades extend from the hub at equal 120-degree angles: one points straight up and two diagonally down left and down right. The three tips lie on the same circle centered on the hub, with the top blade reaching about 4 percent from the top. All blades fully inside the canvas. Compact round white rounded hub with subtle circular mechanical panel seams, softly shaded matte white fiberglass, realistic soft cool gray shading and bright neutral illumination. Clean crisp silhouette. Only the rotor and its three blades. Absolutely no tower, mast, nacelle behind the hub, landscape, horizon, ground, shadow plane, text, logos, labels, watermark, decorative elements, checkerboard texture or UI. Empty regions must be transparent, not white.
```

## Energy Services

Saved files: `public/assets/home/energy-services-800.webp` and `public/assets/home/energy-services-1600.webp`.

```text
Use case: photorealistic-natural. Asset type: full-width renewable-energy website section background, single wide 16:9 bitmap with no UI. Solar photovoltaic panels with crisp deep blue cells mounted on realistic metal frames fill the lower right foreground. Behind the panels a tall white three-bladed wind turbine rises in the right third with two smaller turbines farther away, pale rolling blue-gray hills near the low horizon. Keep the entire left 48 percent clean pure-white sky and white ground, empty for dark headings and service links to be added later in HTML. Wind turbine rotor near 79 percent across and 28 percent down; solar panels mainly to the right of the image midpoint, sloping diagonally toward the lower-right edge. Bright high-key daylight and white seamless atmosphere, crisp inspectable solar panels and wind turbine, neutral shadows, deep blue panel accents, restrained pale hills. Engineering editorial photorealism, not a flat vector illustration. No people, words, logos, branding, overlays, line drawings, watermark, frame, webpage screenshot or UI. Illustrative infrastructure, not a named project.
```
