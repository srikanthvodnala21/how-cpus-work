import { lazy } from 'react'
import type { Course } from '../kit/types'

export const COURSE: Course = {
  id: 'how-cpus-work',
  title: 'How CPUs Work',
  highlight: 'CPUs',
  tagline: 'From a single transistor to a multicore processor: switches, gates, binary, memory, instructions, pipelines and caches, all animated.',
  intro: 'Seven interactive chapters that build a computer from the bottom up. Flip transistors, wire logic gates into an adder, store a bit in a latch, watch a tiny CPU fetch, decode and execute a real program, see why pipelines stall, and learn why the order you loop over an array can make code ten times slower.',
  heroScene: lazy(() => import('./scenes/Hero')),
  heroCaption: 'Four cores step through their pipeline stages in time with the clock while data streams to the shared cache.',
  facts: [{ value: '7', label: 'chapters' }, { value: '1', label: 'working toy CPU' }],
  chapters: [
    {
      id: 'logic-gates',
      tag: 'GATES',
      title: 'Transistors and Logic Gates',
      summary: 'Switches become AND, OR and NOT; NAND builds everything; gates become an adder.',
      minutes: 10,
      sceneTitle: 'From switches to arithmetic',
      sceneHint: 'Flip the inputs and watch current flow',
      scene: lazy(() => import('./scenes/Gates')),
      steps: [
        { title: 'The transistor: an electric switch', body: 'A transistor has a **gate**. Put a voltage on it and current can flow between **source** and **drain**: that is a **1**. Remove it and the path closes: **0**. Toggle the gate voltage. A modern chip has tens of billions of these.' },
        { title: 'Logic gates', body: 'A few transistors make a **logic gate**. **AND** outputs 1 only if both inputs are 1, **OR** if either is, **NOT** flips, and **XOR** means exactly one. Pick a gate, flip the inputs and follow the truth table.' },
        { title: 'NAND can build anything', body: 'NAND (NOT-AND) is **universal**: NOT, AND and OR, and therefore every circuit, can be built from NAND gates alone. Flip A and B and check that each mini-circuit behaves like its target gate.' },
        { title: 'The half adder', body: 'Adding two bits needs just two gates: **sum = A XOR B** and **carry = A AND B**. 1 + 1 = **10** in binary: sum 0, carry 1, just like carrying in decimal.' },
        { title: 'The full adder', body: 'To add multi-bit numbers each column must also accept a **carry in** from the column to its right. Two half adders plus an OR gate do it. Try all eight input combinations.' },
        { title: 'A 4-bit ripple-carry adder', body: 'Chain four full adders and the carry **ripples** from right to left. Set A and B with the sliders: 11 + 6 = 17 doesn’t fit in 4 bits, so the carry-out lights up (**overflow**). Real CPUs add 64-bit numbers in a fraction of a nanosecond.' },
      ],
      deepDive: `**Transistors**: modern chips use **CMOS** logic built from complementary n-type and p-type MOSFETs. A CMOS inverter (NOT) is one pMOS pulling the output up and one nMOS pulling it down. Exactly one of them conducts, so very little power is drawn while it is idle. A NAND gate takes 4 transistors, and AND is a NAND plus an inverter (6). Current chips are built on processes marketed as "3 nm". The name no longer matches any single physical feature, but transistors are now fin-shaped or gate-all-around structures only tens of atoms across.

**Boolean algebra** (George Boole, 1847) gives the rules: De Morgan's laws, \`NOT(A AND B) = (NOT A) OR (NOT B)\`, show why NAND and NOR are each functionally complete. Chip designers write hardware description languages (Verilog, VHDL), and synthesis tools turn them into millions of standard gates.

**Arithmetic**: the ripple-carry adder is simple but slow, because carries propagate one bit at a time. **Carry-lookahead** and **prefix adders** (Kogge-Stone and others) compute all carries in O(log n) gate delays by working out, for each block, whether it generates or propagates a carry. Subtraction reuses the adder with two's complement (invert B, set carry-in = 1). Multipliers are arrays or trees of adders.

**Propagation delay** (picoseconds per gate) limits how many gates fit between clock ticks, which is one reason CPUs are pipelined (chapter 5).`,
      keyPoints: [
        'A transistor is a voltage-controlled **switch**: on = 1, off = 0.',
        'A few transistors make **gates**: AND, OR, NOT, XOR, NAND.',
        '**NAND is universal**: any digital circuit can be built from it.',
        'Gates build **adders**; carries ripple from bit to bit.',
      ],
      quiz: [
        { q: 'What does an XOR gate output when both inputs are 1?', options: ['1', '0', 'It depends on the clock', '2'], answer: 1, explain: 'XOR is 1 only when exactly one input is 1.' },
        { q: 'In a half adder, which gate produces the carry?', options: ['OR', 'XOR', 'AND', 'NOT'], answer: 2, explain: 'Carry is 1 only when both bits are 1: that is AND.' },
        { q: 'Why is NAND called universal?', options: ['It is the fastest gate', 'Every other logic function can be built from NAND gates alone', 'It uses no transistors', 'It stores memory'], answer: 1, explain: 'NOT, AND and OR can all be built from NANDs, so any circuit can.' },
      ],
    },
    {
      id: 'binary',
      tag: 'NUMBERS',
      title: 'Binary, Hex, Negative Numbers and Floats',
      summary: 'How everything becomes bits: place values, hexadecimal, two’s complement, overflow and floating point.',
      minutes: 8,
      sceneTitle: 'Numbers made of bits',
      sceneHint: 'Click the bits; drag the float slider',
      scene: lazy(() => import('./scenes/Binary')),
      steps: [
        { title: 'Counting in binary', body: 'Binary counts like an odometer with only two digits. The last bit flips every step; each bit flips when the one to its right rolls over. Watch 0 → 255 in 8 bits.' },
        { title: 'Place values', body: 'Each position is worth **double** the one to its right: 1, 2, 4… 128. **Click the bits** to build a number. 8 bits = 1 **byte** = values 0 to 255.' },
        { title: 'Hexadecimal', body: 'Long binary is hard to read, so programmers group it into fours: each **hex digit** (0–9, A–F) is exactly 4 bits. `0xB5` = `1011 0101` = 181. Colours like `#FF8800` are three hex bytes.' },
        { title: 'Negative numbers: two’s complement', body: 'Make the top bit worth **−8** (in 4 bits) and the numbers wrap around a circle from −8 to +7. To negate, **flip the bits and add 1**. The same adder then handles subtraction for free.' },
        { title: 'Overflow', body: 'Registers have a fixed width, so 255 + 1 in 8 bits wraps to **0**. Overflow bugs are real: the Year-2038 problem and the Ariane 5 rocket failure both come from numbers too big for their bits.' },
        { title: 'Floating point', body: 'Fractions use **scientific notation in base 2**: sign, exponent and mantissa (IEEE 754). Most decimals can’t be represented exactly, so **0.1 + 0.2 = 0.30000000000000004**. Slide the value and watch the 32 bits.' },
      ],
      deepDive: `**Why binary?** Two voltage levels are easy to tell apart reliably and cheaply, even with noise, temperature changes and billions of transistors. Everything is encoded in bits: numbers, text (UTF-8 uses 1–4 bytes per character), colours (24 bits for RGB), sound samples, instructions.

**Units**: 1 byte = 8 bits. A **word** is a CPU's natural width (64 bits on modern PCs and phones). 1 KiB = 1,024 bytes, while 1 KB is often 1,000. Storage makers use powers of 10, which is why a "1 TB" drive shows as about 931 GiB.

**Two's complement**: an n-bit number covers −2ⁿ⁻¹ … 2ⁿ⁻¹−1. A 64-bit signed integer reaches about ±9.22 × 10¹⁸. Addition, subtraction and multiplication use the same circuits as unsigned numbers; only comparisons and overflow detection differ. Languages handle overflow differently: C (undefined for signed integers), Java (wraps), Rust (panics in debug builds), Python (arbitrary-precision integers).

**IEEE 754 floating point**:

**float32**: 1 sign bit, 8 exponent bits (bias 127), 23 fraction bits; about 7 decimal digits of precision.
**float64 (double)**: 11 exponent bits, 52 fraction bits; about 15–16 digits.

There are special values: ±0, ±∞ and NaN, plus "subnormal" numbers near zero. Rounding errors accumulate, so never use \`==\` on computed floats, and store money in integer cents or decimal types.

**AI hardware** increasingly uses low-precision formats such as **bfloat16**, **FP8** and even 4-bit, because neural networks tolerate the error and smaller numbers mean more operations per second and less memory traffic.`,
      keyPoints: [
        'Bits have **place values** 1, 2, 4, 8…; 8 bits = 1 byte (0–255).',
        '**Hex** digits = 4 bits each; handy shorthand for binary.',
        '**Two’s complement**: flip bits + 1 to negate; one adder does both.',
        'Fixed widths cause **overflow**; floats are approximate (0.1 + 0.2 ≠ 0.3).',
      ],
      quiz: [
        { q: 'What is 1010 in decimal?', options: ['5', '10', '12', '1010'], answer: 1, explain: '8 + 2 = 10.' },
        { q: 'In 8-bit unsigned arithmetic, 255 + 1 equals…', options: ['256', '0 (overflow wraps around)', '−1', 'An error is always raised'], answer: 1, explain: 'The 9th bit is lost; the register wraps to 0.' },
        { q: 'How do you negate a number in two’s complement?', options: ['Flip the top bit only', 'Flip all bits and add 1', 'Subtract it from 255', 'Reverse the bit order'], answer: 1, explain: 'Invert then add one: 0101 (5) → 1010 → 1011 (−5).' },
      ],
    },
    {
      id: 'memory',
      tag: 'MEMORY',
      title: 'Memory: Latches, Clocks, Registers and RAM',
      summary: 'Feedback that remembers, edge-triggered flip-flops, registers, addressing, DRAM refresh and the hierarchy.',
      minutes: 9,
      sceneTitle: 'How circuits remember',
      sceneHint: 'Set and reset the latch; toggle D and watch the clock',
      scene: lazy(() => import('./scenes/Memory')),
      steps: [
        { title: 'The latch: memory from feedback', body: 'Wire two NOR gates into a loop. Press **Set** and Q becomes 1, and it **stays** 1 after you let go, because the loop holds it. **Reset** stores 0. This is one bit of memory made from logic.' },
        { title: 'The clock and the flip-flop', body: 'A **D flip-flop** copies its input D to Q **only on the rising edge** of the clock (orange lines). D changes at random moments, but Q only changes in step with the clock. This keeps billions of circuits synchronised.' },
        { title: 'A register', body: 'Put 8 flip-flops side by side and you have an **8-bit register**. The data on the input wires can change freely, and the register captures them only on the clock tick. Registers are the CPU’s fastest storage.' },
        { title: 'RAM: addressing a grid', body: 'Main memory is a huge grid of cells. An **address** goes into a **decoder**, which selects exactly one row, and its bits flow onto the data bus. Any address takes about the same time: **random access**. Move the address slider.' },
        { title: 'DRAM leaks and must be refreshed', body: 'Each DRAM bit is a tiny **capacitor**: charged = 1. The charge leaks away within milliseconds, so the memory controller **refreshes** every row continually. Turn refresh off and watch 1s fade into 0s.' },
        { title: 'The memory hierarchy', body: 'Fast memory is small and expensive; big memory is slow. If one CPU cycle took a second, an L1 hit would take ~4 seconds, a RAM access about **4 minutes**, and an SSD read **about 5 days**. Caches bridge that gap (chapter 6).' },
      ],
      deepDive: `**Sequential logic**: circuits whose outputs depend on past inputs as well as current ones. The SR latch is the simplest. The **gated D latch** adds an enable signal. The **edge-triggered D flip-flop** (two latches in master-slave form) captures data only at a clock edge, which makes timing analysis tractable: between edges, signals must settle through the logic (the setup and hold times).

**Clock**: a crystal oscillator plus PLLs generate GHz clocks distributed across the chip by a carefully balanced clock tree. A 5 GHz clock has a 200 ps period; light travels only about 6 cm in that time. Modern chips use many clock domains and gate clocks off to idle units to save power.

**SRAM vs DRAM**:

**SRAM** (caches, register files): 6 transistors per bit forming cross-coupled inverters, so it is fast and needs no refresh, but it is large per bit.
**DRAM** (main memory): 1 transistor + 1 capacitor per bit, so it is dense and cheap, but slower and must be refreshed (typically every 32–64 ms).

**DDR5** modules transfer on both clock edges at up to about 6–8 GT/s. **HBM** (high-bandwidth memory) stacks DRAM dies right next to GPUs and AI accelerators.

**Flash / SSD** is **non-volatile**: floating-gate or charge-trap cells keep their charge without power, and 3D NAND stacks 200+ layers. Reads take tens of microseconds, writes happen in pages and erases in large blocks, and cells wear out, so SSD controllers do wear levelling.

**Virtual memory**: programs use virtual addresses that the CPU's **MMU** translates through page tables (cached in the **TLB**) into physical RAM addresses, giving each process isolation and the illusion of its own memory.`,
      keyPoints: [
        '**Feedback** loops (latches) store bits; flip-flops update on the **clock edge**.',
        'Registers = groups of flip-flops; fastest storage in the CPU.',
        '**RAM** uses an address decoder; **DRAM** capacitors need constant **refresh**.',
        'Hierarchy: registers → caches → RAM → SSD, each slower and bigger.',
      ],
      quiz: [
        { q: 'When does an edge-triggered D flip-flop update its output?', options: ['Whenever D changes', 'Only at the clock’s rising edge', 'When power is turned off', 'Every millisecond'], answer: 1, explain: 'It samples D only at the active clock edge.' },
        { q: 'Why must DRAM be refreshed?', options: ['To cool it', 'Its capacitors leak charge and would lose data', 'To update the clock', 'To defragment it'], answer: 1, explain: 'Charge leaks within milliseconds; refresh rewrites every row.' },
        { q: 'Which is fastest?', options: ['SSD', 'RAM', 'L3 cache', 'Registers'], answer: 3, explain: 'Registers are inside the core and accessed within a cycle.' },
      ],
    },
    {
      id: 'fetch-execute',
      tag: 'CPU',
      title: 'Fetch, Decode, Execute: Inside a CPU',
      summary: 'Program counter, instruction register, control unit, registers and ALU running a real (toy) program.',
      minutes: 10,
      sceneTitle: 'A tiny CPU running a loop',
      sceneHint: 'Watch each phase, then run the whole program',
      scene: lazy(() => import('./scenes/Cpu')),
      steps: [
        { title: 'The parts of a CPU', body: 'A core has a **program counter** (PC: address of the next instruction), an **instruction register**, a **control unit**, **registers** (R0, R1) and an **ALU** for arithmetic. Instructions and data live in **memory** on the right. The cycle repeats: fetch, decode, execute.' },
        { title: 'Fetch', body: 'The PC’s value goes out on the **address bus** (“give me address 2”). Memory replies on the **data bus** with the instruction’s bits, which land in the **instruction register**. The PC then advances to the next address.' },
        { title: 'Decode', body: 'The control unit splits the instruction’s bits into **fields**: an **opcode** (what to do) and operands (which registers, which value). It then sets up the control signals: which registers to read and what the ALU should do.' },
        { title: 'Execute', body: '**ADD R0, R1**: the ALU adds the two registers and writes the result back into R0. Other instructions load or store memory, or change the PC to **jump**. That is how loops and if-statements work.' },
        { title: 'Run the program', body: 'This program adds 5 + 4 + 3 + 2 + 1 using a loop: `ADD`, `SUB`, then `JNZ` jumps back while R1 isn’t zero. Finally `STORE` writes **15** to address 7. Change the clock speed.' },
        { title: 'From code to machine code', body: 'You write a `for` loop; a **compiler** turns it into assembly instructions, and an assembler turns those into **binary machine code**. Each line of C maps to one or more instructions. The CPU only ever sees the numbers.' },
      ],
      deepDive: `This is the **von Neumann architecture** (1945): instructions and data share one memory, and the CPU repeatedly **fetches** the instruction at the program counter, **decodes** it and **executes** it.

**Instruction set architectures (ISAs)** define the contract between software and hardware: the registers, instructions, encodings and memory model.

**x86-64** (Intel, AMD): CISC heritage, variable-length instructions (1–15 bytes); internally decoded into simpler micro-operations.
**ARM / AArch64**: fixed 32-bit instructions, load/store design. Used in phones, Apple M-series chips and many servers.
**RISC-V**: an open, modular ISA that is growing fast in embedded and research.

**Instruction categories**: arithmetic and logic (ADD, AND, shifts), data movement (LOAD/STORE, MOV), control flow (JMP, conditional branches, CALL/RET using the stack), plus SIMD, atomic and system instructions. **Flags or condition registers** record results such as zero, negative, carry and overflow, which branches test.

**Calling functions**: CALL pushes the return address onto the **stack** (a memory region tracked by the stack pointer register); RET pops it. Local variables and saved registers also live in stack frames.

**Privilege**: CPUs run in user mode or kernel mode. System calls and interrupts switch to the operating system safely. Interrupts let devices (keyboard, network, timer) get the CPU's attention; the timer interrupt drives the scheduler.

The toy machine here uses 16-bit instructions with a 4-bit opcode. Real CPUs follow the same loop but overlap and reorder many instructions at once (next chapter).`,
      keyPoints: [
        'The **PC** points at the next instruction; **fetch** loads it into the IR.',
        '**Decode** splits the bits into opcode and operands; the control unit sets signals.',
        '**Execute** uses the ALU, memory or a jump (which changes the PC).',
        'Compilers translate code → assembly → **machine code** for an ISA.',
      ],
      quiz: [
        { q: 'What does the program counter hold?', options: ['The result of the last addition', 'The address of the next instruction', 'The number of programs running', 'The clock speed'], answer: 1, explain: 'The PC tells fetch where to read the next instruction.' },
        { q: 'How does a loop work at the machine level?', options: ['The CPU repeats the whole program', 'A jump/branch instruction sets the PC back to an earlier address', 'The compiler copies the body many times only', 'The ALU counts automatically'], answer: 1, explain: 'Conditional branches change the PC, so execution returns to earlier instructions.' },
        { q: 'Which part performs additions and comparisons?', options: ['Program counter', 'ALU', 'Instruction register', 'Data bus'], answer: 1, explain: 'The Arithmetic Logic Unit does arithmetic and logic operations.' },
      ],
    },
    {
      id: 'pipelining',
      tag: 'SPEED',
      title: 'Pipelining, Hazards and Branch Prediction',
      summary: 'Overlapping instructions like laundry, stalls and forwarding, mispredicted branches and out-of-order execution.',
      minutes: 10,
      sceneTitle: 'Keeping every stage busy',
      sceneHint: 'Toggle forwarding; sort the data for the branch predictor',
      scene: lazy(() => import('./scenes/Pipeline')),
      steps: [
        { title: 'The laundry analogy', body: 'Washing, drying and folding four loads one at a time takes 12 hours. Start the next wash while the first load dries and it takes **6**. Each load still takes 3 hours (latency), but throughput triples. Toggle pipelining.' },
        { title: 'A 5-stage pipeline', body: 'Split each instruction into **fetch, decode, execute, memory, write-back**. Every cycle all five stages work on different instructions. Once the pipeline is full, **one instruction finishes every cycle**.' },
        { title: 'Data hazards', body: '`SUB` needs R1, but `ADD` hasn’t written it back yet. The pipeline must **stall** (insert bubbles). **Forwarding** passes the ALU result straight to the next instruction and removes the stalls. Toggle it.' },
        { title: 'Control hazards', body: 'A branch’s direction is only known in the execute stage, but the CPU has already fetched the next instructions. If it guessed wrong they are **flushed**, wasting cycles. Deep pipelines lose 15–20 cycles per mistake.' },
        { title: 'Branch prediction', body: 'So CPUs **predict**. A simple 2-bit counter learns each branch’s habit. On random data the branch below is a coin flip (~50% right). **Sort the data** and the same code becomes predictable, close to 100%, and much faster.' },
        { title: 'Out-of-order and superscalar', body: 'Instruction 1 waits for memory. Why should 3, 4 and 6 wait too? **Out-of-order** cores run any instruction whose inputs are ready, and issue several per cycle (**superscalar**), then commit results in program order.' },
      ],
      deepDive: `**Pipelining** raises throughput without making any single instruction faster. Its ideal speed-up equals the number of stages, but **hazards** get in the way:

**Structural**: two instructions need the same hardware unit.
**Data**: read-after-write dependencies, solved by forwarding/bypassing or stalling. Loads that miss in the cache cause long stalls.
**Control**: branches and jumps, solved by branch prediction and speculative execution.

**Branch predictors** have evolved from 2-bit counters to correlating and global-history predictors (gshare), and now to TAGE and perceptron-based designs that reach about 95–99% accuracy on typical code. A **branch target buffer** predicts *where* a jump goes, and a **return stack** predicts function returns. Programmers can help with predictable data, branchless code (conditional moves) or sorting, as the famous "why is processing a sorted array faster?" example shows.

**Out-of-order execution** (Tomasulo's algorithm, 1967) uses **register renaming** to remove false dependencies, **reservation stations** to wait for operands, and a **reorder buffer** (ROB, hundreds of entries) to retire instructions in program order. That ordering gives precise exceptions. Modern big cores decode 6–10 instructions per cycle and have hundreds of instructions in flight.

**Speculation risks**: Spectre and Meltdown (2018) showed that speculative execution can leave measurable traces in caches, which leak secrets across security boundaries. Mitigations came in microcode, operating systems, compilers and new hardware designs.

**Performance equation**:

\`time = instructions × cycles per instruction (CPI) × seconds per cycle\`

Pipelining, prediction and out-of-order execution all attack CPI.`,
      keyPoints: [
        'Pipelining overlaps stages: **throughput ↑**, latency unchanged.',
        '**Data hazards** cause stalls; **forwarding** removes many of them.',
        'Mispredicted **branches** flush the pipeline; predictors guess ~95–99% right.',
        '**Out-of-order** cores run ready instructions early and retire in order.',
      ],
      quiz: [
        { q: 'What does pipelining primarily improve?', options: ['Latency of each instruction', 'Throughput: instructions completed per cycle', 'Memory size', 'Power usage'], answer: 1, explain: 'Each instruction takes as long as before, but more are completed per unit of time.' },
        { q: 'Why can sorting data make an if-statement inside a loop faster?', options: ['Sorted data uses less memory', 'The branch becomes predictable, so fewer pipeline flushes', 'The compiler removes the if', 'Sorted numbers add faster'], answer: 1, explain: 'Predictable branches avoid misprediction penalties.' },
        { q: 'What technique sends an ALU result directly to the next instruction?', options: ['Forwarding (bypassing)', 'Flushing', 'Refreshing', 'Paging'], answer: 0, explain: 'Forwarding avoids waiting for write-back.' },
      ],
    },
    {
      id: 'caches',
      tag: 'CACHE',
      title: 'Caches and Locality',
      summary: 'Hits vs misses, mapping, cache lines, traversal order, cache levels and coherence between cores.',
      minutes: 10,
      sceneTitle: 'Keeping data close',
      sceneHint: 'Compare row vs column traversal',
      scene: lazy(() => import('./scenes/Cache')),
      steps: [
        { title: 'Why caches exist', body: 'An L1 hit returns in ~4 cycles; going all the way to RAM takes ~**250**. Watch the race. Without caches, a modern core would spend almost all its time waiting for memory.' },
        { title: 'Hits, misses and eviction', body: 'A small cache with 8 lines: each address can only go in line `address mod 8`. Watch the stream: repeated addresses **hit**, new ones **miss** and evict whatever was there. Addresses 3, 11, 19, 27 and 35 keep kicking each other out.' },
        { title: 'Cache lines and spatial locality', body: 'A miss loads a whole **64-byte line**. Reading an array in order, the first element of each line misses and the next 7 hit. Prefetchers even fetch the next line in advance.' },
        { title: 'Loop order matters', body: 'A 2-D array is stored row by row. Walking **row by row** uses every element of each line; **column by column** touches a new line every step and evicts lines before reusing them. Same maths, very different speed. Switch and compare.' },
        { title: 'The levels', body: 'Each core has its own **L1** (split into instructions and data) and **L2**; all cores share a big **L3**, then the memory controller and DRAM. A miss falls through each level in turn.' },
        { title: 'Coherence and false sharing', body: 'When a core writes to a line, other cores’ copies are **invalidated** (protocols like MESI). Two cores updating different variables that share a line keep stealing it from each other: **false sharing**.' },
      ],
      deepDive: `**Locality** is what makes caches work:

**Temporal locality**: recently used data is likely to be used again (loop counters, hot objects).
**Spatial locality**: nearby data is likely to be used soon (arrays, instruction streams).

**Organisation**: a cache is divided into **sets**, each holding **ways** (lines). An address splits into tag, index (which set) and offset (byte within the line).

**Direct-mapped** (1 way): simple and fast, but prone to conflict misses.
**N-way set-associative** (typically 8–16 ways for L1/L2): a line can sit in any way of its set; replacement uses LRU-like policies.
**Fully associative**: any line anywhere; used for small structures like TLBs.

**The three Cs of misses**: compulsory (first touch), capacity (working set too big) and conflict (mapping collisions).

**Writes**: write-back caches mark lines dirty and write them to memory only on eviction. Write buffers hide store latency.

**Coherence**: protocols like **MESI** (Modified, Exclusive, Shared, Invalid) keep per-core caches consistent by snooping or directories. **False sharing** shows up in multithreaded code; fix it by padding or aligning hot per-thread data to 64 bytes.

**Software techniques**: arrange data in arrays of structs vs structs of arrays to suit access patterns, use **blocking/tiling** for matrix operations, avoid pointer chasing (linked lists scatter nodes across memory), and remember that memory bandwidth, not arithmetic, is often the real bottleneck. Profilers such as perf or VTune report cache-miss rates directly.

Some chips add an **L4** or large stacked caches, e.g. AMD 3D V-Cache, which significantly speeds up cache-sensitive workloads like games.`,
      keyPoints: [
        'RAM is ~100× slower than L1: caches hide that latency.',
        'Misses load whole **64-byte lines**; sequential access mostly **hits**.',
        '**Loop order** and data layout can change speed 5–10×.',
        'Cores keep caches **coherent**; beware **false sharing**.',
      ],
      quiz: [
        { q: 'You read an array element that misses in cache. What gets loaded?', options: ['Only that element', 'The whole cache line containing it (e.g. 64 bytes)', 'The entire array', 'Nothing until the next miss'], answer: 1, explain: 'Caches move fixed-size lines, so neighbours come along for free.' },
        { q: 'A C 2-D array is stored row by row. Which loop order is cache-friendly?', options: ['Outer loop over columns, inner over rows', 'Outer loop over rows, inner over columns', 'Random order', 'They are identical'], answer: 1, explain: 'Walking along rows accesses consecutive memory.' },
        { q: 'What is false sharing?', options: ['Two threads sharing a variable correctly', 'Different variables on the same cache line causing cores to invalidate each other', 'A security bug in caches', 'Using shared L3'], answer: 1, explain: 'The line ping-pongs between cores even though the data is unrelated.' },
      ],
    },
    {
      id: 'multicore',
      tag: 'PARALLEL',
      title: 'Multicore, Threads, SIMD and GPUs',
      summary: 'The power wall, more cores, Amdahl’s law, scheduling, vector instructions and massively parallel GPUs.',
      minutes: 10,
      sceneTitle: 'Doing many things at once',
      sceneHint: 'Add cores; change the parallel fraction',
      scene: lazy(() => import('./scenes/Cores')),
      steps: [
        { title: 'The power wall', body: 'Transistor counts kept doubling (Moore’s law), and clock speeds rose too, until about **2004**. Power grows with frequency × voltage², so faster clocks made chips too hot. The extra transistors went into **more cores** instead.' },
        { title: 'Many cores, many tasks', body: '24 independent jobs spread over several cores finish proportionally sooner. Slide from 1 to 8 cores. Web servers, video encoding and rendering scale like this.' },
        { title: 'Amdahl’s law', body: 'But most programs have a **serial** part that can’t be split. With 90% parallel work, 8 cores give 4.7× and infinite cores at most **10×**. Move the slider: the serial fraction sets the ceiling.' },
        { title: 'Threads and the scheduler', body: 'You run more programs than you have cores. The operating system gives each **thread** a time slice of a few milliseconds and **context-switches** between them so fast that everything seems simultaneous.' },
        { title: 'SIMD: one instruction, many numbers', body: 'Vector units (SSE, AVX, NEON) apply **one instruction to 4–16 values at once**. Adding two arrays of 8 numbers takes 8 scalar instructions or **1** vector instruction. Compilers and libraries use these for media, games and AI.' },
        { title: 'CPU vs GPU', body: 'A CPU has a few big cores tuned for fast single tasks. A **GPU** has thousands of small cores running the same program on different data: perfect for pixels and the matrix maths of neural networks.' },
      ],
      deepDive: `**Dennard scaling** (1974) predicted that as transistors shrank, voltage would drop so power density stayed constant. It broke down around 2005–2007, when leakage current stopped voltage from falling further. Since then performance has come from:

**Parallelism**: more cores, SMT, wider SIMD.
**Specialisation**: GPUs, NPUs, media encoders, crypto units.
**Heterogeneous cores**: performance plus efficiency cores, as in ARM big.LITTLE, Apple M-series and Intel hybrid designs.
**Packaging**: chiplets and 3D stacking.

**Amdahl's law**: speed-up = 1 / ((1 − p) + p/n). **Gustafson's law** offers the optimistic counterpart: with more cores we usually tackle *bigger* problems, so the parallel part grows.

**Concurrency hazards**: shared data needs synchronisation: locks, atomic instructions (compare-and-swap) and memory barriers. Otherwise you get **race conditions**. Too much locking causes contention or **deadlocks**. CPUs also have relaxed **memory models**, so threads may observe each other's writes in surprising orders without proper barriers.

**GPUs** group threads into warps or wavefronts (32 or 64) that execute in lock-step (SIMT), hide memory latency by switching between thousands of threads, and have very high memory bandwidth (HBM, over 3 TB/s). **Tensor cores** perform small matrix multiplications per instruction, which is the backbone of AI training and inference.

**Measuring performance**: use profilers and counters (IPC, cache misses, branch misses). Optimise algorithms first, then data layout, then parallelism. A cache-friendly single thread often beats a careless multithreaded version.`,
      keyPoints: [
        'Clock speeds hit a **power wall** (~2004); performance now comes from **parallelism**.',
        '**Amdahl’s law**: the serial fraction caps the speed-up.',
        'The OS **time-slices** threads across cores via context switches.',
        '**SIMD** and **GPUs** apply one operation to many data items at once.',
      ],
      quiz: [
        { q: 'If 75% of a program can run in parallel, what is the maximum possible speed-up?', options: ['75×', '4×', 'Unlimited', '1.75×'], answer: 1, explain: '1 / (1 − 0.75) = 4.' },
        { q: 'Why did clock speeds stop rising quickly after ~2004?', options: ['Transistors stopped shrinking', 'Power and heat grew too large (the power wall)', 'Nobody needed faster CPUs', 'Memory got faster'], answer: 1, explain: 'Dynamic power ∝ C·V²·f, and voltage could no longer drop enough.' },
        { q: 'What does a SIMD instruction do?', options: ['Runs several programs at once', 'Applies the same operation to multiple data values at once', 'Switches threads', 'Predicts branches'], answer: 1, explain: 'Single Instruction, Multiple Data.' },
      ],
    },
  ],
}
