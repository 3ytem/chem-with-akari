# Study Room

A chemistry and history review site with a tutor you design. Each topic has a short lesson, flashcards and a quiz; the tutor reacts to every answer out loud and explains it. Chemistry questions get a scientific calculator and math keys (×10ⁿ, xʸ, x²) for typed answers.

**Chemistry** (99 questions): Measurement & Problem Solving · Properties & States of Matter · Atoms & Elements · Nomenclature · Chemical Composition.

**History** (102 questions, written only from the class notes):
- Unit 1 · Trade networks: Medieval trade networks · The First Global Era · Palmares
- Unit 2 · Gunpowder empires: The Ottoman Empire · Qing China · Spain
- Unit 3 · Changes in thought: The Renaissance · The Protestant Reformation

## Your tutor
On the first visit you type your name (and a tutor name if you want). Everything else is in Customize, or you can make more tutors:
- **Look**: a living 3D orb (liquid, crystal, particles or globe) in any colour. It changes with their mood, leans toward your mouse and pulses with their voice. You can also upload your own picture for each expression.
- **Personality**: 8 presets (tsundere, cheerful, cool, gentle, rival, dramatic, chill, coach), plus an optional second personality mixed in, plus your own catchphrases.
- **Relationship**: friends, rivals, fake couple or teacher & student, each with its own ranks.
- **Voice**: a natural neural voice ([Kokoro-82M](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX), 28 voices) that runs on your own device. It downloads once (330 MB fast mode on computers with WebGPU, 90 MB light mode otherwise) and then works offline. The browser's basic voice fills in while it loads.

The site opens with a 3D intro, then runs over a live WebGL background with a liquid-glass lens around the cursor; cards tilt under the mouse. It drops to half frame rate when idle, and Calm mode turns effects down further. No background music. Progress is saved in the browser (localStorage); nothing is sent anywhere.

Plain HTML/CSS/JS with no build step, hosted on GitHub Pages. `data.js` and `history.js` hold the questions, `personas.js` the personalities, `scene.js` the 3D intro, background and orbs (three.js), `calc.js` the calculator, `audio.js` + `voice-worker.js` the sound effects and voice.
