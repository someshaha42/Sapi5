# S5 Editor (React + Vite + TypeScript)

Web rewrite of the **S5 Editor** Android application (`someshaha42/saon5`), built with React, Vite, TypeScript, and Tailwind CSS.

## Features
- **Project Library & Settings**: Create, open, sort, rename, duplicate, select/delete projects with `localStorage` persistence. Light, Dark, and System theme support plus timeline duration/speed/sensitivity settings.
- **Maximized Canvas Preview**: Aspect-ratio locked preview (`9:16`, `16:9`, `4:5`, `1:1`, `Custom`), solid/blur/checkerboard backgrounds, layer selection with drag-to-move, scale/rotate handles, fullscreen player, and live drawing overlay.
- **Multi-Track Timeline**: Ruler with short timestamps, center playhead, grouped tracks, clip drag/trim/vertical reorder, split, zoom, and keyframe diamond markers. Switches to a compact single-layer strip when an option panel is open.
- **Tool Panels**: Media import (image/video/audio + sample clip + text), Transform (Move XY/Z, Rotate X/Y/Z, Scale, Flip, Opacity), Mask (Split, Mirror, Rectangle, Circle), Drawing (brush types, shapes, eraser, fill, color picker), Shadow (Stroke/Border/Shadow), Effects (12 Unified, 4 3D Depth, 8 Emboss), Speed (multiplier + Speed Rate & Time-Remap interactive Bezier curves), Keyframe Curve Graph (Line, Bezier, Bounce, Step + 28 easing presets), Text, Filter, Volume & Audio FX toggles, and Canvas Background.
- **Browser Export**: Exports compositions using HTML5 `<canvas>` + `MediaRecorder` (WebM/MP4 where supported, PNG fallback) with live progress and download.

## Development
```bash
npm install
npm run dev     # Starts Vite on http://0.0.0.0:3000
npm run build   # Production build
npm run lint    # TypeScript type check
```

## Browser Adaptations
- Project state and settings persist in `localStorage`.
- Uploaded media uses in-session browser object URLs; reload requires re-selecting local files outside the bundled `GoldenValley.jpg` demo clip.
- Video export runs client-side through `MediaRecorder` rather than Android Media3/hardware H.264 encoders.
