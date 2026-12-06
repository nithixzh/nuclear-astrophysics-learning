# Project Instructions: Nuclear Astrophysics Learning Hub

> **Purpose:** This document is the standing operating guide for all future work in this repository. Read it before changing course content, visualizations, simulations, navigation, or deployment.

## 1. Project identity and scope

This repository is a learning companion for the NPTEL Nuclear Astrophysics course associated with Prof. Anil Kumar Gourishetty, IIT Roorkee. Its purpose is to help a student learn the course carefully, not to replace the lectures or turn the site into a general-purpose astronomy encyclopedia.

The professor's lecture transcript and the official course material are the primary authority for:
- the syllabus and order of topics;
- the concepts and terminology taught;
- the equations, symbols, assumptions, and derivations;
- the physical interpretations emphasized in the lectures;
- the scope and level expected in each week.

The eight-week learning plan currently follows this structure:

1. Introduction and observational foundations
2. Stellar properties and reaction fundamentals
3. Nuclear reaction rates
4. Charged-particle reactions
5. Stellar burning
6. Stellar nucleosynthesis
7. Experimental nuclear astrophysics
8. Experimental methods

Treat this as the working course map, not permission to invent content for a week whose transcript has not yet been reviewed.

## 2. Non-negotiable change-control rules

These rules take priority over convenience or aesthetic improvements.

1. **Only work on the week or feature explicitly authorized by the user.** Do not continue into the next week just because it appears to be the natural next task.
2. **Do not redesign, rewrite, simplify away, delete, or rearrange existing material unless the user specifically asks.**
3. Preserve all working explanations, equations, animations, references, diagrams, interactive controls, navigation, and styling that are outside the requested change.
4. A request to add something is not permission to remove or replace something else.
5. Do not silently restore previously removed features or reintroduce previously rejected content. Ask first if a past decision is unclear.
6. Do not change Week 1 content after it has been paused/wrapped unless the user explicitly reopens that work.
7. Do not mix this website's course work with separate projects, such as the HF theory/nuclear-physics preparation roadmap or a TALYS assignment. Keep their notes, objectives, and deliverables separate.
8. If an instruction is ambiguous and different interpretations could change repository content, stop and ask one focused question before editing.
9. Never claim a change is deployed, tested in a browser, or working live unless that exact outcome has actually been verified.
10. Do not make broad cleanup, refactoring, dependency upgrades, or formatting-only changes as part of a narrowly scoped content request.

## 3. Before starting any task

Complete these checks before editing:

- Read the user's latest instruction and identify the exact requested outcome.
- Inspect the current repository state, default branch, relevant branch, recent commits, and working files.
- Read the relevant existing page/component and nearby styles/scripts before changing them.
- Identify dependencies and links between the target feature and other pages or components.
- Check whether the requested material already exists. Extend it rather than creating a duplicate.
- Identify what must remain unchanged and record those preservation constraints.
- Review the relevant lecture transcript pages/sections before writing course content.
- If the transcript does not support a detail, mark it as supplementary or ask. Do not attribute it to the professor.

Do not assume that a remembered file layout or an earlier commit is still current. Inspect the live repository state for every new task.

## 4. How to process each week's lecture material

Use the same disciplined workflow for every week.

### Step 1: Establish the source boundary

Read the assigned lecture transcript from beginning to end, including equations, captions, figure references, examples, and stated assumptions. Record the lecture numbers and source page ranges covered.

The transcript is the syllabus boundary. Reordering material for clarity is acceptable when it does not alter the professor's intended progression. Do not silently add advanced material, omit a topic because it seems repetitive, or replace the professor's treatment with a textbook's treatment.

### Step 2: Build a topic inventory

Create a structured inventory of:
- major concepts;
- definitions and terminology;
- physical quantities and symbols;
- equations and derivations;
- assumptions and limiting cases;
- examples and numerical applications;
- physical interpretations;
- figures, experimental setups, and processes;
- references or papers explicitly mentioned.

Keep the inventory traceable to lecture/page locations. Separate a concept stated in the lecture from an explanation added to make it easier to understand.

### Step 3: Define learning objectives

For each lesson, state what a learner should be able to explain, derive, calculate, interpret, or distinguish after studying it. Use observable tasks rather than vague objectives such as “understand nuclear reactions.”

Do not inflate the objectives beyond the source material. If an extension is useful, label it clearly as optional supplementary context.

### Step 4: Divide the week into coherent lessons

Group related lecture material into lessons that have a clear conceptual progression. A lesson should have:
- a precise title;
- a short motivation;
- prerequisite reminders where necessary;
- definitions and physical meaning;
- the source equations and derivations;
- a worked example or interpretation where appropriate;
- a concise recap;
- references beside the material they support.

Avoid both extremes: one enormous page that overwhelms the learner, and many tiny pages that fragment a single derivation.

### Step 5: Write the explanation

Explain the physical idea before or alongside the mathematics. Define every symbol when it first appears in a lesson. State units, sign conventions, assumptions, and the meaning of each term.

For derivations:
- preserve the professor's notation unless a notation change is necessary;
- show substitutions and algebraic steps rather than jumping to the result;
- explain why a mathematical operation is being performed;
- state the physical meaning of intermediate expressions;
- distinguish an exact expression from an approximation;
- identify the conditions under which a limiting case applies;
- check dimensions and limiting behaviour.

Never use proportionality as a substitute for an exact derivation when the task asks for the formula itself. Do not change a minus sign, exponent, integration limit, statistical factor, or unit silently. If the transcript appears inconsistent, flag the issue and investigate it rather than silently “correcting” the source.

## 5. Choosing the right teaching medium

Every visual element must solve a learning problem. Do not add animation or interactivity merely to make a page look busy.

### Use a static diagram when

- the learner needs to identify parts of an apparatus or physical system;
- spatial relationships matter more than time evolution;
- a reaction scheme, energy-level diagram, or geometry can be understood in one frame;
- labels and arrows communicate the idea more clearly than motion.

### Use an animation when

- the physical process changes with time;
- the order of events is essential;
- motion, propagation, collision, decay, or evolution is the concept being taught;
- a sequence of static frames would otherwise require lengthy prose.

An animation must show the correct physical sequence, not just attractive motion. Include labels, a readable pace, a pause/replay mechanism where practical, and a nearby explanation. Do not imply that a schematic animation is to scale unless it really is.

### Use an interactive graph when

- students need to see how one or more parameters change a relationship;
- comparing curves or regimes reveals the physics;
- a meaningful input range and physically valid domain can be defined;
- the graph can teach something beyond a static plot.

Clearly label axes, units, parameters, and fixed assumptions. Explain what changes when a control is moved. Use sensible defaults and prevent controls from entering invalid or misleading regimes. A graph must not imply unsupported precision.

### Use a simulation when

- students can explore a process by changing initial conditions or parameters;
- the underlying model and assumptions can be explained;
- outputs can be interpreted physically;
- the simulation is sufficiently stable and responsive for the intended use.

Show the governing model, parameter meanings, units, limitations, and what the learner should investigate. Distinguish an educational toy model from a quantitatively predictive calculation. Never present an illustrative model as experimental data or a full stellar-evolution calculation.

### Use an illustration or photograph when

- visual recognition or context is important;
- the object, instrument, or phenomenon is difficult to picture from words alone.

Use relevant, scientifically accurate images. Provide a caption and source/credit. Do not use an image simply as decoration.

### Use equations and prose when

The concept is fundamentally mathematical or conceptual and a visual element would add little. A clean derivation is often better than a flashy widget.

## 6. Interactive learning design

Each interactive element should answer a clear student question.

- State the question or experiment the learner is about to perform.
- Explain what each control represents and give units.
- Choose a physically meaningful default.
- Keep the display readable on desktop and mobile.
- Show important numerical values, not only visual movement.
- Explain the expected trend and the physical reason behind it.
- Where appropriate, include a reset control and a short interpretation prompt.
- Keep the model's assumptions visible.
- Avoid controls that change several unrelated things at once.
- Do not make a widget depend on hidden knowledge that has not yet been taught.

A useful interaction lets a student test an idea, observe a consequence, and explain why it happened.

## 7. Scientific accuracy and notation

Scientific correctness outranks visual polish.

- Use the notation and definitions established by the lecture.
- Define symbols locally; do not assume every learner remembers a symbol from a previous week.
- Keep subscripts, superscripts, Greek letters, reaction notation, units, and parentheses unambiguous.
- Check equations independently before publishing.
- Perform dimensional analysis on derived expressions.
- Check special cases and physical limits.
- Distinguish number density, mass density, abundance, mass fraction, reaction rate per pair, rate per volume, and rate per particle. Do not treat related quantities as interchangeable.
- Distinguish entrance channels, exit channels, and intermediate/resonant states accurately.
- State whether a quantity is measured, calculated, assumed, or illustrative.
- Do not fabricate numerical values, citations, experimental results, or source attributions.
- If a formula is taken from a supplementary source rather than the lecture, identify that source.
- If the source material is ambiguous, preserve the ambiguity in a note and ask for clarification where it affects the result.

## 8. References and source handling

References belong next to the explanation they support, not hidden in an unrelated list.

For every reference:
- provide enough bibliographic information to identify it;
- use a stable DOI, publisher, arXiv, or official course link where available;
- check that the cited work actually supports the nearby claim;
- distinguish references explicitly recommended in the course from additional reading;
- do not invent authors, titles, years, journal names, or links;
- do not imply that the professor recommended a paper unless the course material says so.

For external images, datasets, code, and figures, preserve attribution and license information. Do not copy a figure or paper wholesale when a properly attributed original diagram or concise explanation would be more appropriate. If using a course figure, retain its context and do not distort its scientific meaning.

## 9. Code, design, and accessibility

- Follow the repository's existing architecture and conventions.
- Prefer small, scoped changes over broad rewrites.
- Keep content, presentation, and interaction logic understandable and maintainable.
- Use descriptive names and comments for non-obvious scientific logic.
- Avoid unnecessary dependencies and oversized assets.
- Optimize animations and simulations so they do not freeze or overwhelm ordinary devices.
- Ensure layouts work on narrow mobile screens as well as desktop.
- Use readable contrast, legible font sizes, keyboard-accessible controls, visible focus states, and meaningful labels.
- Provide text explanations for important visual information.
- Respect reduced-motion preferences where practical.
- Ensure graphs and diagrams do not rely on colour alone to communicate meaning.
- Keep navigation consistent and avoid dead links or duplicate routes.

Do not trade accessibility or scientific clarity for visual effects.

## 10. Testing and verification

After each authorized change:

1. Inspect the diff and confirm that only intended files changed.
2. Check for accidental deletion, duplicated sections, broken links, malformed markup, and console/runtime errors where testing tools are available.
3. Test the affected page at desktop and mobile widths.
4. Test every control, animation, graph, and simulation that was changed.
5. Check equations, units, labels, captions, references, and source attribution.
6. Confirm that unrelated pages and existing features remain intact.
7. Run the repository's available build, lint, or validation commands.
8. Report exactly what was tested and what could not be tested.

A successful commit is not proof that the live site works. After deployment, verify the actual published URL before reporting that it is live. If browser verification is unavailable, say so plainly.

## 11. Git and deployment safety

- Inspect the current branch and working tree before every Git operation.
- Confirm the target branch and exact files before committing.
- Keep commits narrowly scoped and use descriptive messages.
- Never force-push, reset, rewrite history, delete branches, or overwrite files without explicit authorization.
- Never merge or deploy unrelated work as part of a content task.
- Preserve all user-created commits and existing work.
- Before a branch promotion, compare the source and target branches and inspect the changed files.
- After a merge or push, verify the resulting target-branch commit and changed-file list.
- Do not assume GitHub Pages has finished deploying immediately after a commit.
- If a deployment workflow fails, inspect the failure and report it. Do not repeatedly push speculative fixes.
- Do not claim a rollback is complete until the repository state has been checked.

## 12. Communication and work rhythm

Give the user concise, actionable updates in small batches, generally around five or six concrete steps at a time. Do not bury them in long status reports.

For substantial work:
- first state the exact scope you intend to change;
- ask one focused question if an important ambiguity remains;
- work only after authorization;
- summarize changed files and verification results;
- identify any unresolved issue honestly.

The user prefers detailed scientific explanations but short, practical software-work instructions. Do not confuse those two preferences.

## 13. Lessons from earlier project work

Use these as safeguards, not as permission to revisit old work.

- A visual can be scientifically attractive but still be pedagogically weak. Every graph, animation, and diagram needs a clear teaching purpose and an explanation.
- Preserve the distinction between a conceptual schematic and a quantitative physical model.
- When explaining a graph such as an abundance distribution, explain the axes, normalization, peaks/features, and physical interpretation rather than leaving the learner to infer them.
- When teaching the Coulomb barrier, connect the potential-energy picture to the physical difficulty of bringing charged nuclei together and to the role of tunnelling where that is part of the source lesson.
- When teaching telescope diffraction and resolving power, distinguish aperture, wavelength, angular resolution, and the assumptions behind the formula.
- For spallation or other reaction animations, make the origin and direction of emitted particles clear and ensure the depiction respects the stated physical process and conservation laws.
- Previous decisions to remove or pause a feature must be respected. Do not restore a removed stellar-spectrum comparison or other retired element without explicit permission.
- Week 1 has been paused/wrapped. Do not make opportunistic edits to it while working on later weeks.

## 14. Week-completion checklist

Before calling a week complete, confirm:

- [ ] All assigned lecture material for the week has been reviewed.
- [ ] Every major topic in the transcript is represented.
- [ ] The lesson sequence follows a clear and faithful progression.
- [ ] Learning objectives are specific and source-aligned.
- [ ] All symbols, variables, units, and assumptions are defined.
- [ ] Derivations have no skipped algebraic steps that matter pedagogically.
- [ ] Equations pass dimensional and limiting-case checks.
- [ ] Physical interpretations accompany important equations.
- [ ] Examples and calculations are checked.
- [ ] Every diagram, animation, graph, and simulation has a clear learning purpose.
- [ ] Visuals are scientifically accurate, labelled, and explained.
- [ ] References are relevant, traceable, and correctly attributed.
- [ ] Supplementary material is clearly distinguished from course material.
- [ ] Mobile layout, accessibility, and performance have been checked.
- [ ] Existing site features and unrelated weeks remain intact.
- [ ] The exact changed files and test results have been reviewed.
- [ ] The user has been told what is complete and what remains.

**Completion means the material is accurate, teachable, navigable, and verified. It does not mean every topic needs an animation or every page needs an interactive widget.**
