# Avatar Me - Project Context

## App Concept
An all-in-one VTuber avatar creation and animation app. Users describe their character, AI generates a rigged 3D avatar, and face tracking brings it to life in real time.

## Core Flow
1. **Describe** → User types a description of their avatar (or picks from presets)
2. **Generate** → AI creates a 3D model with proper rigging and blend shapes
3. **Animate** → Camera face tracking drives the avatar in real time
4. **Use** → Stream, record, or export for use in other apps

## Key Technical Components

### 1. AI Avatar Generation (Text → 3D Model)
- Text-to-3D generation (Tripo API, Meshy, or similar)
- Output must be VRM format with proper bone rigging
- Must include facial blend shapes (52 ARKit-compatible) for animation
- Pre-built templates/presets for quick start

### 2. Face Tracking
- **iOS**: Apple ARKit (52 facial blend shapes, TrueDepth camera)
- **Android/Cross-platform**: Google MediaPipe (40+ blend shapes, any camera)
- Tracks: head rotation, eye gaze, blinks, mouth, eyebrows, expressions

### 3. Real-Time 3D Rendering & Animation
- Map face tracking data to avatar blend shapes/bones
- Real-time rendering at 30+ FPS
- Background removal / virtual backgrounds

## Tech Stack (TBD)
- **Platform**: TBD (Mobile vs Desktop vs Web)
- **3D Engine**: Unity or Unreal (strongest for real-time 3D + face tracking)
- **AI Generation**: API-based (Tripo, Meshy, or custom pipeline)
- **Face Tracking**: ARKit (iOS) + MediaPipe (Android/Web)
- **Avatar Format**: VRM (industry standard for VTuber avatars)

## Research & References
- [Tripo - AI 3D Models From Text](https://www.tripo3d.ai/)
- [3D AI Studio](https://www.3daistudio.com/)
- [Apple ARKit Face Tracking](https://developer.apple.com/documentation/ARKit/tracking-and-visualizing-faces)
- [Google MediaPipe](https://discourse.threejs.org/t/3d-avatar-real-time-facial-tracking-using-mediapipe-face-landmark/51590)
- [VSeeFace (reference app)](https://www.vseeface.icu/)
- [Live3D (reference app)](https://live3d.io/)
- [VRM Format](https://vrm.dev/en/)

## Open Questions
1. Platform target (mobile, desktop, web, or cross-platform?)
2. 2D (Live2D style) vs 3D avatars (or both?)
3. Target audience (casual users, streamers, content creators?)
4. Monetization model
5. Real-time generation vs pre-generated avatar library
6. Unity vs Unreal vs custom renderer

## Status
- **Phase**: Research & Planning
