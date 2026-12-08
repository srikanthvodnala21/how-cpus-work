# How CPUs Work

From a single transistor to a multicore processor: switches, gates, binary, memory, instructions, pipelines and caches, all animated.

Seven interactive chapters that build a computer from the bottom up. Flip transistors, wire logic gates into an adder, store a bit in a latch, watch a tiny CPU fetch, decode and execute a real program, see why pipelines stall, and learn why the order you loop over an array can make code ten times slower.

**Live site:** https://srikanthvodnala21.github.io/how-cpus-work/

![Home page](docs/screenshots/home.png)

## What is inside

- **7 animated chapters**, each built around one large interactive scene.
- **42 narrated steps**: press *Auto-play* and each step re-poses the animation to show exactly what the text describes, or step through at your own pace.
- **Hands-on controls** in every scene (sliders, toggles, clickable diagrams) to experiment freely.
- A **deep dive** and **key points** for every chapter, plus **21 quiz questions** with explanations.
- **Progress tracking** saved in your browser (no account, no tracking), **dark and light themes**, keyboard-friendly controls, reduced-motion support and a responsive layout for phones and tablets.

## Chapters

| # | Chapter | What you will see |
|---|---|---|
| 1 | **Transistors and Logic Gates** | Switches become AND, OR and NOT; NAND builds everything; gates become an adder. |
| 2 | **Binary, Hex, Negative Numbers and Floats** | How everything becomes bits: place values, hexadecimal, two’s complement, overflow and floating point. |
| 3 | **Memory: Latches, Clocks, Registers and RAM** | Feedback that remembers, edge-triggered flip-flops, registers, addressing, DRAM refresh and the hierarchy. |
| 4 | **Fetch, Decode, Execute: Inside a CPU** | Program counter, instruction register, control unit, registers and ALU running a real (toy) program. |
| 5 | **Pipelining, Hazards and Branch Prediction** | Overlapping instructions like laundry, stalls and forwarding, mispredicted branches and out-of-order execution. |
| 6 | **Caches and Locality** | Hits vs misses, mapping, cache lines, traversal order, cache levels and coherence between cores. |
| 7 | **Multicore, Threads, SIMD and GPUs** | The power wall, more cores, Amdahl’s law, scheduling, vector instructions and massively parallel GPUs. |

## Screenshots

| | |
|---|---|
| ![Chapter scene](docs/screenshots/chapter-a.png) | ![Chapter scene, light theme](docs/screenshots/chapter-b.png) |

## Run it locally

Requires Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check and build into dist/
npm run preview    # serve the production build
```

## How it is built

- **React + TypeScript + Vite**, styled with **Tailwind CSS**, page transitions with **Motion**.
- Every scene is hand-drawn on an HTML **canvas** with a small animation kit (`src/kit`): a DPR-aware `Canvas` that pauses when off screen, a step clock that replays a scene when the narration step changes, and an animated sequence-diagram renderer.
- Course content lives in `src/course/index.ts` (chapters, narration, deep dives, quizzes); scenes live in `src/course/scenes/` and load on demand.
- Hash-based routing, so the static build works on GitHub Pages without any server configuration.

## Deployment

Pushing to `main` runs `.github/workflows/deploy.yml`, which type-checks, builds and publishes `dist/` to GitHub Pages.

## Contributing

Ideas, corrections and new scenes are welcome. Fork the repository, create a branch, run `npm run build` to make sure everything type-checks, and open a pull request with a screenshot of any visual change.

## License

[MIT](LICENSE)
