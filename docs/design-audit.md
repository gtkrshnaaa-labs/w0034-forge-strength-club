# Design Audit and Credibility Refinement: w0034-forge-strength-club

## 1. Scope

This audit reviews the shipped visual system for the Strength gym site against real-world sector expectations. The 3D renders are treated as placeholder illustrations that clients will replace with real photography, so every image slot must remain neutral, photo-ready, and independent of decorative frame styling.

## 2. Credibility Findings

- Hazard stripes, cut-corner buttons, rubber seal badge, Anton all-caps, and orange blocks felt like gym merchandise rather than a premium coached facility.
- Heavy black outlines and offset cards competed with class data and pricing, reducing scannability of timetable and membership.
- Bright orange surfaces risked accessibility contrast and made dark equipment renders feel cartoonish.

## 3. Revised Art Direction

Premium strength performance: near-black steel, chalk bone, restrained ember accent, Barlow Condensed display, Inter body, dark photo plates and segmented controls.

## 4. Changes Applied

- Removed hazard strip and hero seal; replaced neon orange and cut corners with ink, chalk bone, and accessible ember buttons.
- Rebuilt timetable, class cards, membership plans, and join form with 8px controls, hairline borders, soft ambient depth, and clearer price hierarchy.
- Introduced dark photographic equipment plates and refined stat/process bands for a serious training-floor tone.
- Fixed contrast on brand mark and plan flag and cleaned section header alignment.

## 5. Photo-Ready Image Contract

All hero, card, journal, and detail image containers use restrained neutral gradients, consistent border radii, and `object-fit: contain` presentation. Replacing a Three.js PNG with real photography only requires updating the image file and, where appropriate, switching the object-fit treatment to `cover`.

## 6. Verification

- Playwright functional, accessibility, and responsive suite passes 10/10.
- Evidence package recaptured at revision 2 with fresh screenshots across desktop and mobile states.
