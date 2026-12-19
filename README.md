# Om Patra — Robotics & AI

Static portfolio for https://omptra.github.io. Open index.html directly or run
`python -m http.server 8000` in this directory. No build step is required.

The arm is a procedural Three.js illustration, with a static WebP fallback. Scrolling drives a two-link inverse kinematics solve, closes the gripper and lifts the projects section.
Drag left or right, or focus the arm and use the keyboard arrows to rotate it. Reduced
motion disables pointer tracking and scroll animation. Both CV links open the PDF in a new tab.

Anime.js 5.1.0 controls the entrance and scroll sequence (assets/anime-LICENSE.md).
Three.js and Space Grotesk are hosted locally. See assets/THREE-LICENSE and
assets/OFL.txt. The FrameSearch preview comes from omptra/FrameSearch.

The semiconductor fab scene uses a locally stored generated background. factory.js provides
the project turntable, notebook navigation, record drawers,
and optional Web Audio effects. The 3D title uses Archivo Black letter outlines
from assets/name.js under assets/archivo-license.txt.

The MG996R explorer in servo.js is an original procedural teaching model.
The 10:40 gear pairs, internal dimensions, demonstration travel and split
sequence illustrate the mechanism and are not measured CAD data.
Published servo specifications: https://towerpro.com.tw/product/mg996r/
Gear layout reference: https://sparks.gogo.co.nz/servo/bmg996r-bearing-change.html
The arm's enclosed harness layout is inspired by the ABB IRB 1200.
