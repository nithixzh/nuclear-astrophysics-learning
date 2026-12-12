/* Course concept map data. Generated from the week pages and the concept list;
   every concept cites the lessons that teach it (week/topic id). */
window.CONCEPT_MAP = {
 "size": [
  2140,
  1324
 ],
 "regions": [
  {
   "id": "obs",
   "title": "What we observe",
   "desc": "The facts in the sky that the course sets out to explain.",
   "x": 0,
   "y": 0,
   "w": 1476,
   "h": 220
  },
  {
   "id": "early",
   "title": "The early universe",
   "desc": "The Big Bang and the light elements made outside stars.",
   "x": 1704.0,
   "y": 0,
   "w": 436,
   "h": 220
  },
  {
   "id": "found",
   "title": "Nuclear physics foundations",
   "desc": "Masses, energies and nuclear states that every reaction depends on.",
   "x": 0,
   "y": 336,
   "w": 228,
   "h": 566
  },
  {
   "id": "theory",
   "title": "Reaction theory",
   "desc": "How likely a reaction is, and how fast it runs in a hot plasma.",
   "x": 360.0,
   "y": 336,
   "w": 644,
   "h": 566
  },
  {
   "id": "burn",
   "title": "Stellar burning",
   "desc": "The sequence of fuels that powers a star and builds the elements up to iron.",
   "x": 1136.0,
   "y": 336,
   "w": 436,
   "h": 566
  },
  {
   "id": "heavy",
   "title": "Beyond iron",
   "desc": "Neutron captures that make the heavy elements.",
   "x": 1704.0,
   "y": 336,
   "w": 436,
   "h": 566
  },
  {
   "id": "lab",
   "title": "Measuring reactions",
   "desc": "Beams, targets, detectors and methods that give the cross-sections.",
   "x": 0,
   "y": 1018,
   "w": 2140,
   "h": 306
  }
 ],
 "regionLinks": [
  {
   "a": "early",
   "b": "obs",
   "label": "sets the H and He start of"
  },
  {
   "a": "obs",
   "b": "theory",
   "label": "poses the questions for"
  },
  {
   "a": "found",
   "b": "theory",
   "label": "supplies masses, Q-values and levels to"
  },
  {
   "a": "theory",
   "b": "burn",
   "label": "gives the reaction rates that drive"
  },
  {
   "a": "burn",
   "b": "heavy",
   "label": "supplies seeds and neutrons for"
  },
  {
   "a": "burn",
   "b": "obs",
   "label": "predicts the abundances, neutrinos and light seen in"
  },
  {
   "a": "heavy",
   "b": "obs",
   "label": "predicts the heavy-element patterns seen in"
  },
  {
   "a": "lab",
   "b": "theory",
   "label": "measures the cross-sections used in"
  },
  {
   "a": "theory",
   "b": "lab",
   "label": "tells which reactions and energies to measure in"
  }
 ],
 "nodes": [
  {
   "id": "q_goals",
   "region": "obs",
   "label": "Two big questions",
   "text": "Why do stars shine for billions of years, and where do the chemical elements come from? Nuclear astrophysics answers both with the same nuclear reactions, which is why the course moves from astronomy to thermonuclear reactions.",
   "refs": [
    [
     1,
     "why"
    ],
    [
     2,
     "thermonuclear"
    ]
   ],
   "sources": [],
   "future": false,
   "x": 22.0,
   "y": 58.0,
   "w": 184,
   "h": 56
  },
  {
   "id": "o_tools",
   "region": "obs",
   "label": "Telescopes and\nobserving windows",
   "text": "Optical, radio and space astronomy. The atmosphere lets only some wavelengths through, the resolving power of a telescope is set by wavelength over aperture, and parallax gives the distances of nearby stars. γ-ray lines such as 1809 keV can only be seen from space.",
   "refs": [
    [
     1,
     "observe"
    ]
   ],
   "sources": [],
   "future": false,
   "x": 230.0,
   "y": 58.0,
   "w": 184,
   "h": 56
  },
  {
   "id": "o_stars",
   "region": "obs",
   "label": "Stars in numbers:\nmass, light, lifetime",
   "text": "The Sun's mass, radius, luminosity and temperature, and how other stars compare. More massive stars are far more luminous (L ∝ M³·⁵), so they use up their fuel much faster and live much shorter lives.",
   "refs": [
    [
     1,
     "sun"
    ],
    [
     2,
     "mass-luminosity"
    ]
   ],
   "sources": [],
   "future": false,
   "x": 438.0,
   "y": 58.0,
   "w": 184,
   "h": 56
  },
  {
   "id": "o_hr",
   "region": "obs",
   "label": "H–R diagram",
   "text": "Luminosity plotted against surface temperature. Most stars lie on the main sequence, burning hydrogen; red giants and white dwarfs are later stages. The pattern is a map of stellar evolution, and so of the burning stages inside stars.",
   "refs": [
    [
     2,
     "hr"
    ]
   ],
   "sources": [],
   "future": false,
   "x": 646.0,
   "y": 58.0,
   "w": 184,
   "h": 56
  },
  {
   "id": "o_nu",
   "region": "obs",
   "label": "Neutrinos from the Sun\nand supernovae",
   "text": "Neutrinos escape straight from the core, so detecting them shows that fusion is running inside the Sun right now. This is the third direct evidence of nucleosynthesis, after technetium and aluminium-26.",
   "refs": [
    [
     2,
     "neutrinos"
    ]
   ],
   "sources": [],
   "future": false,
   "x": 854.0,
   "y": 58.0,
   "w": 184,
   "h": 56
  },
  {
   "id": "o_sn",
   "region": "obs",
   "label": "Supernova light curves",
   "text": "After the explosion the light fades at the rate set by the decay ⁵⁶Ni → ⁵⁶Co → ⁵⁶Fe (half-lives about 6 and 77 days). The light curve is powered by freshly made radioactive nuclei: the fourth evidence of nucleosynthesis.",
   "refs": [
    [
     2,
     "supernova"
    ]
   ],
   "sources": [],
   "future": false,
   "x": 1270.0,
   "y": 58.0,
   "w": 184,
   "h": 56
  },
  {
   "id": "o_galaxy",
   "region": "obs",
   "label": "Binaries, galaxies\nand interstellar space",
   "text": "Stars come singly, in pairs and in clusters; they belong to galaxies such as the Milky Way, which holds about 10¹¹ stars. Between the stars lies thin gas and dust, the interstellar medium.",
   "refs": [
    [
     1,
     "binary"
    ],
    [
     1,
     "galaxy"
    ]
   ],
   "sources": [],
   "future": false,
   "x": 22.0,
   "y": 142.0,
   "w": 184,
   "h": 56
  },
  {
   "id": "o_cycle",
   "region": "obs",
   "label": "Nebulae and the\ncycle of matter",
   "text": "Stars form from clouds of gas and dust, burn, and return processed matter to space in winds, planetary nebulae and supernovae. The next generation forms from this enriched gas: about 10 billion years of cycling built up the matter of the solar system.",
   "refs": [
    [
     1,
     "nebulae"
    ],
    [
     1,
     "cycle"
    ]
   ],
   "sources": [],
   "future": false,
   "x": 230.0,
   "y": 142.0,
   "w": 184,
   "h": 56
  },
  {
   "id": "o_metal",
   "region": "obs",
   "label": "Metallicity and\nstellar populations",
   "text": "Astronomers call every element beyond helium a 'metal'. A star's metal content records how many earlier generations enriched its gas: Population I stars are metal-rich, Population II stars are old and metal-poor.",
   "refs": [
    [
     1,
     "metal"
    ]
   ],
   "sources": [],
   "future": false,
   "x": 438.0,
   "y": 142.0,
   "w": 184,
   "h": 56
  },
  {
   "id": "o_abund",
   "region": "obs",
   "label": "The abundance curve",
   "text": "How common each nuclide is in the solar system (normalised to 10⁶ silicon atoms). Hydrogen and helium dominate; Li, Be and B are rare; there is a peak at iron and double peaks beyond it. These features are the fingerprints that nuclear astrophysics must explain.",
   "refs": [
    [
     1,
     "abund"
    ]
   ],
   "sources": [],
   "future": false,
   "x": 646.0,
   "y": 142.0,
   "w": 184,
   "h": 56
  },
  {
   "id": "o_tc",
   "region": "obs",
   "label": "Technetium in\nred giants",
   "text": "In 1952 Merrill found technetium lines in red giants such as R Geminorum. No isotope of Tc is stable and the longest-lived ones last a few million years, so the Tc was made inside the star itself: the first direct evidence that nucleosynthesis is still happening.",
   "refs": [
    [
     1,
     "tc"
    ]
   ],
   "sources": [],
   "future": false,
   "x": 854.0,
   "y": 142.0,
   "w": 184,
   "h": 56
  },
  {
   "id": "o_al26",
   "region": "obs",
   "label": "Aluminium-26 and\nthe 1809 keV sky",
   "text": "²⁶Al (half-life 7.17 × 10⁵ years) decays to an excited state of ²⁶Mg, which emits a 1809 keV γ ray. Space telescopes see this line along the whole Milky Way: about 2–3 solar masses of fresh ²⁶Al exist in the Galaxy at any time.",
   "refs": [
    [
     1,
     "al26"
    ]
   ],
   "sources": [],
   "future": false,
   "x": 1062.0,
   "y": 142.0,
   "w": 184,
   "h": 56
  },
  {
   "id": "e_hubble",
   "region": "early",
   "label": "Hubble's law and\nthe 2.7 K background",
   "text": "Galaxies recede with speeds proportional to their distance, and the whole sky glows with microwave radiation at 2.7 K. Both point back to a hot, dense beginning: the Big Bang, about 13.8 billion years ago.",
   "refs": [
    [
     2,
     "hubble"
    ]
   ],
   "sources": [],
   "future": false,
   "x": 1726.0,
   "y": 58.0,
   "w": 184,
   "h": 56
  },
  {
   "id": "e_bbn",
   "region": "early",
   "label": "Primordial\nnucleosynthesis",
   "text": "In the first minutes after the Big Bang, protons and neutrons combined into nuclei before the free neutrons (half-life about 10 minutes) could decay. This made the hydrogen and helium of the universe, with a trace of ⁷Li.",
   "refs": [
    [
     1,
     "cycle"
    ],
    [
     1,
     "libeb"
    ]
   ],
   "sources": [],
   "future": false,
   "x": 1934.0,
   "y": 58.0,
   "w": 184,
   "h": 56
  },
  {
   "id": "e_spall",
   "region": "early",
   "label": "Li, Be, B and\ncosmic-ray spallation",
   "text": "Lithium, beryllium and boron are destroyed by proton capture inside stars, so stars cannot explain them. Most are made in interstellar space, when fast cosmic-ray protons smash C, N and O nuclei (spallation).",
   "refs": [
    [
     1,
     "libeb"
    ]
   ],
   "sources": [],
   "future": false,
   "x": 1726.0,
   "y": 142.0,
   "w": 184,
   "h": 56
  },
  {
   "id": "f_mass",
   "region": "found",
   "label": "Mass defect and\nbinding energy",
   "text": "A nucleus weighs less than its separate protons and neutrons; the missing mass is its binding energy. Aston's 1920 finding that helium is lighter than four hydrogen atoms led Eddington to the idea that fusion powers the Sun. Binding energy per nucleon peaks near iron and nickel.",
   "refs": [
    [
     1,
     "history"
    ],
    [
     2,
     "q-value"
    ]
   ],
   "sources": [],
   "future": false,
   "x": 22,
   "y": 394.0,
   "w": 184,
   "h": 56
  },
  {
   "id": "f_q",
   "region": "found",
   "label": "Q-value",
   "text": "The energy released (Q > 0) or needed (Q < 0) in a reaction, from the masses before and after: Q = (initial mass − final mass)c², usually worked out from tabulated mass excesses.",
   "refs": [
    [
     2,
     "q-value"
    ]
   ],
   "sources": [],
   "future": false,
   "x": 22,
   "y": 537.3,
   "w": 184,
   "h": 56
  },
  {
   "id": "f_gaps",
   "region": "found",
   "label": "Mass gaps at\nA = 5 and A = 8",
   "text": "No stable nucleus has mass number 5 or 8. ⁸Be falls apart into two α particles almost at once, so heavier nuclei cannot be built one helium nucleus at a time by simple steps.",
   "refs": [
    [
     2,
     "mass-gaps"
    ],
    [
     6,
     "be8"
    ]
   ],
   "sources": [],
   "future": false,
   "x": 22,
   "y": 680.7,
   "w": 184,
   "h": 56
  },
  {
   "id": "f_shell",
   "region": "found",
   "label": "Shell model and\nγ decay",
   "text": "Nucleons fill shells; closed shells give the magic numbers. The shell model supplies the energy levels, spins, parities and γ-ray transition strengths that reaction rates need, and the selection rules decide which γ transitions are allowed.",
   "refs": [
    [
     5,
     "gamma"
    ]
   ],
   "sources": [],
   "future": false,
   "x": 22,
   "y": 824.0,
   "w": 184,
   "h": 56
  },
  {
   "id": "t_xs",
   "region": "theory",
   "label": "Cross-section σ",
   "text": "The probability of a reaction, expressed as an effective area (unit: barn). The professor calls it the most crucial quantity of the course: everything about rates, energy and abundances follows from σ(E).",
   "refs": [
    [
     2,
     "cross-section"
    ]
   ],
   "sources": [],
   "future": false,
   "x": 382.0,
   "y": 394.0,
   "w": 184,
   "h": 56
  },
  {
   "id": "t_mb",
   "region": "theory",
   "label": "Maxwell–Boltzmann\nenergies",
   "text": "In a star the nuclei are a hot gas in thermal equilibrium, so their relative energies follow the Maxwell–Boltzmann distribution. Composition is described by mass fractions.",
   "refs": [
    [
     3,
     "mass-fraction"
    ]
   ],
   "sources": [],
   "future": false,
   "x": 590.0,
   "y": 394.0,
   "w": 184,
   "h": 56
  },
  {
   "id": "t_rate",
   "region": "theory",
   "label": "Reaction rate ⟨σv⟩",
   "text": "Reactions per unit volume per unit time: r = N₁N₂⟨σv⟩/(1 + δ₁₂), where ⟨σv⟩ is σ times relative speed, averaged over the Maxwell–Boltzmann distribution. This is the number stellar models need.",
   "refs": [
    [
     2,
     "reaction-rate"
    ],
    [
     3,
     "rate-practice"
    ]
   ],
   "sources": [],
   "future": false,
   "x": 798.0,
   "y": 394.0,
   "w": 184,
   "h": 56
  },
  {
   "id": "t_barrier",
   "region": "theory",
   "label": "Coulomb barrier",
   "text": "Two positive nuclei repel. The barrier is about a MeV high, while thermal energies in the Sun are about a keV, so classically no fusion could happen at all.",
   "refs": [
    [
     1,
     "history"
    ],
    [
     4,
     "barrier"
    ]
   ],
   "sources": [],
   "future": false,
   "x": 382.0,
   "y": 480.0,
   "w": 184,
   "h": 56
  },
  {
   "id": "t_tunnel",
   "region": "theory",
   "label": "Quantum tunnelling\nand the Gamow factor",
   "text": "Quantum mechanics lets nuclei pass through the barrier with a small probability, about e^(−2πη). This probability falls steeply at low energy and with the charges of the nuclei.",
   "refs": [
    [
     4,
     "tunnel"
    ]
   ],
   "sources": [],
   "future": false,
   "x": 590.0,
   "y": 480.0,
   "w": 184,
   "h": 56
  },
  {
   "id": "t_gamow",
   "region": "theory",
   "label": "The Gamow peak",
   "text": "The rate integrand is the product of the falling Maxwell–Boltzmann tail and the rising tunnelling probability. It peaks at E₀, the Gamow window, where almost all stellar reactions happen.",
   "refs": [
    [
     4,
     "gamow"
    ],
    [
     4,
     "peakprops"
    ]
   ],
   "sources": [],
   "future": false,
   "x": 798.0,
   "y": 480.0,
   "w": 184,
   "h": 56
  },
  {
   "id": "t_screen",
   "region": "theory",
   "label": "Electron screening",
   "text": "Electrons around the nuclei lower the barrier a little. Screening is different in a laboratory target (atoms) and in a star (plasma), so lab data at the lowest energies must be corrected.",
   "refs": [
    [
     4,
     "screening"
    ]
   ],
   "sources": [],
   "future": false,
   "x": 382.0,
   "y": 566.0,
   "w": 184,
   "h": 56
  },
  {
   "id": "t_sfactor",
   "region": "theory",
   "label": "Astrophysical\nS-factor",
   "text": "σ(E) = S(E) e^(−2πη)/E. Removing the steep tunnelling and 1/E factors leaves S(E), which changes slowly with energy, so measurements at higher energies can be carried down to the Gamow window.",
   "refs": [
    [
     4,
     "types"
    ],
    [
     4,
     "sfactor"
    ]
   ],
   "sources": [],
   "future": false,
   "x": 590.0,
   "y": 566.0,
   "w": 184,
   "h": 56
  },
  {
   "id": "t_tdep",
   "region": "theory",
   "label": "Temperature\nsensitivity",
   "text": "Near the Gamow peak the rate behaves like a power of temperature, Tⁿ, with n larger for higher charges. This is why the CNO cycle overtakes the pp chain in hotter stars.",
   "refs": [
    [
     4,
     "tdep"
    ],
    [
     5,
     "tdep"
    ]
   ],
   "sources": [],
   "future": false,
   "x": 798.0,
   "y": 566.0,
   "w": 184,
   "h": 56
  },
  {
   "id": "t_resonance",
   "region": "theory",
   "label": "Resonances and\nBreit–Wigner",
   "text": "If the energy matches a state of the compound nucleus, the cross-section jumps (Breit–Wigner formula). A narrow resonance adds a rate term set by its strength ωγ and e^(−E_R/kT).",
   "refs": [
    [
     4,
     "types"
    ],
    [
     4,
     "bw"
    ],
    [
     4,
     "resrate"
    ]
   ],
   "sources": [],
   "future": false,
   "x": 382.0,
   "y": 652.0,
   "w": 184,
   "h": 56
  },
  {
   "id": "t_saha",
   "region": "theory",
   "label": "Long-lived states\nand the Saha equation",
   "text": "When an intermediate state lives long enough, it comes into equilibrium with its constituents. The Saha equation gives how many such nuclei are present, as for ⁸Be in helium burning.",
   "refs": [
    [
     4,
     "saha"
    ]
   ],
   "sources": [],
   "future": false,
   "x": 590.0,
   "y": 652.0,
   "w": 184,
   "h": 56
  },
  {
   "id": "t_lifetime",
   "region": "theory",
   "label": "Mean lifetime\nof a nucleus",
   "text": "How long a nucleus survives in a star before it is destroyed by a reaction or decays: τ = 1/(N⟨σv⟩) for destruction by reactions. Deuterium in the Sun lasts only about a second.",
   "refs": [
    [
     3,
     "lifetime"
    ]
   ],
   "sources": [],
   "future": false,
   "x": 798.0,
   "y": 652.0,
   "w": 184,
   "h": 56
  },
  {
   "id": "t_neutron",
   "region": "theory",
   "label": "Neutron-induced\nreactions",
   "text": "Neutrons feel no Coulomb barrier. At low energies σ ∝ 1/v, so ⟨σv⟩ is constant; higher partial waves change this at higher energies.",
   "refs": [
    [
     3,
     "neutron"
    ],
    [
     5,
     "neutrons"
    ],
    [
     5,
     "partialwaves"
    ]
   ],
   "sources": [],
   "future": false,
   "x": 382.0,
   "y": 738.0,
   "w": 184,
   "h": 56
  },
  {
   "id": "t_inverse",
   "region": "theory",
   "label": "Inverse reactions",
   "text": "If 1 + 2 → 3 + 4 can happen, so can 3 + 4 → 1 + 2. Their cross-sections and rates are linked by detailed balance, with a factor e^(−Q/kT) that makes inverse reactions matter only when the star is hot.",
   "refs": [
    [
     3,
     "inverse-xs"
    ],
    [
     3,
     "inverse-rate"
    ]
   ],
   "sources": [],
   "future": false,
   "x": 590.0,
   "y": 738.0,
   "w": 184,
   "h": 56
  },
  {
   "id": "t_network",
   "region": "theory",
   "label": "Abundance evolution\nand networks",
   "text": "dN/dt = production − destruction, for every nucleus at once. Solving this network with the rates gives the energy output and the composition a star leaves behind.",
   "refs": [
    [
     3,
     "abundance"
    ]
   ],
   "sources": [],
   "future": false,
   "x": 798.0,
   "y": 738.0,
   "w": 184,
   "h": 56
  },
  {
   "id": "t_photo",
   "region": "theory",
   "label": "Photon-induced\nreactions",
   "text": "Radiative capture 1 + 2 → 3 + γ and its reverse, photodisintegration 3 + γ → 1 + 2. At high temperatures energetic photons in the plasma can break nuclei apart.",
   "refs": [
    [
     3,
     "photon"
    ],
    [
     3,
     "photodis"
    ]
   ],
   "sources": [],
   "future": false,
   "x": 382.0,
   "y": 824.0,
   "w": 184,
   "h": 56
  },
  {
   "id": "b_stages",
   "region": "burn",
   "label": "Burning stages\nand their order",
   "text": "The fuel with the lowest Coulomb barrier burns first: hydrogen, then helium, carbon, neon, oxygen and silicon. Between stages the core contracts and heats until the next fuel can ignite.",
   "refs": [
    [
     4,
     "burning"
    ],
    [
     5,
     "stages"
    ]
   ],
   "sources": [],
   "future": false,
   "x": 1158.0,
   "y": 394.0,
   "w": 184,
   "h": 56
  },
  {
   "id": "b_energy",
   "region": "burn",
   "label": "Energy production",
   "text": "Energy released per gram per second: ε = Q r / ρ. Summed over the star, nuclear energy production balances the luminosity.",
   "refs": [
    [
     3,
     "energy"
    ]
   ],
   "sources": [],
   "future": false,
   "x": 1366.0,
   "y": 394.0,
   "w": 184,
   "h": 56
  },
  {
   "id": "b_ppreac",
   "region": "burn",
   "label": "The p + p reaction",
   "text": "p + p → d + e⁺ + ν needs a weak-interaction step during the brief encounter, so it is extremely slow: far too slow ever to measure in the laboratory. Its slowness is why the Sun lives about 10 billion years.",
   "refs": [
    [
     5,
     "pp"
    ],
    [
     5,
     "sunage"
    ]
   ],
   "sources": [],
   "future": false,
   "x": 1158.0,
   "y": 480.0,
   "w": 184,
   "h": 56
  },
  {
   "id": "b_ppchains",
   "region": "burn",
   "label": "pp chains",
   "text": "Four protons become one ⁴He (Q = 26.73 MeV) through deuterium and ³He burning. The pp-I chain dominates in the Sun; pp-II and pp-III run through ⁷Be and ⁸B and emit higher-energy neutrinos.",
   "refs": [
    [
     5,
     "deuterium"
    ],
    [
     5,
     "he3"
    ],
    [
     5,
     "chains"
    ]
   ],
   "sources": [],
   "future": false,
   "x": 1366.0,
   "y": 480.0,
   "w": 184,
   "h": 56
  },
  {
   "id": "b_cno",
   "region": "burn",
   "label": "CNO cycles",
   "text": "Carbon, nitrogen and oxygen act as catalysts that turn four protons into helium. The slowest step is ¹⁴N(p,γ)¹⁵O. The CNO cycles dominate hydrogen burning in stars hotter than about 20 million K.",
   "refs": [
    [
     5,
     "cn"
    ],
    [
     5,
     "cno"
    ]
   ],
   "sources": [],
   "future": false,
   "x": 1158.0,
   "y": 566.0,
   "w": 184,
   "h": 56
  },
  {
   "id": "b_hotcno",
   "region": "burn",
   "label": "Hot CNO, NeNa\nand MgAl cycles",
   "text": "At higher temperatures and densities, unstable nuclei capture protons before they can decay, and heavier catalysts join in. The MgAl cycle passes through ²⁵Mg(p,γ)²⁶Al.",
   "refs": [
    [
     5,
     "hot"
    ]
   ],
   "sources": [],
   "future": false,
   "x": 1366.0,
   "y": 566.0,
   "w": 184,
   "h": 56
  },
  {
   "id": "b_he",
   "region": "burn",
   "label": "Helium burning\nin red giants",
   "text": "When core hydrogen runs out, the core contracts and heats until helium ignites, and the star swells into a red giant. Side reactions such as ¹³C(α,n) and ²²Ne(α,n) release neutrons.",
   "refs": [
    [
     6,
     "helium"
    ],
    [
     6,
     "blocking"
    ],
    [
     5,
     "neutrons"
    ]
   ],
   "sources": [],
   "future": false,
   "x": 1158.0,
   "y": 652.0,
   "w": 184,
   "h": 56
  },
  {
   "id": "b_hoyle",
   "region": "burn",
   "label": "Triple-α and\nthe Hoyle state",
   "text": "α + α ⇌ ⁸Be, then ⁸Be + α → ¹²C. The step is fast enough only because of a resonance, the 0⁺ Hoyle state of ¹²C just above the ⁸Be + α threshold, predicted from the carbon abundance.",
   "refs": [
    [
     6,
     "be8"
    ],
    [
     6,
     "hoyle"
    ],
    [
     6,
     "measure"
    ]
   ],
   "sources": [],
   "future": false,
   "x": 1366.0,
   "y": 652.0,
   "w": 184,
   "h": 56
  },
  {
   "id": "b_c12ag",
   "region": "burn",
   "label": "¹²C(α,γ)¹⁶O and\nthe C/O ratio",
   "text": "Part of the carbon captures another α particle and becomes oxygen, setting the carbon-to-oxygen ratio (about 0.6). The next step, ¹⁶O(α,γ)²⁰Ne, is blocked, so helium burning ends at oxygen.",
   "refs": [
    [
     6,
     "survival"
    ],
    [
     6,
     "blocking"
    ]
   ],
   "sources": [],
   "future": false,
   "x": 1158.0,
   "y": 738.0,
   "w": 184,
   "h": 56
  },
  {
   "id": "b_adv",
   "region": "burn",
   "label": "Carbon, neon, oxygen\nand silicon burning",
   "text": "Heavier fuels burn at ever higher temperatures and for ever shorter times, ending with silicon burning, which builds the iron peak. Neon and silicon burning work partly through photodisintegration.",
   "refs": [
    [
     6,
     "carbon"
    ],
    [
     6,
     "neon"
    ],
    [
     6,
     "oxysil"
    ]
   ],
   "sources": [],
   "future": false,
   "x": 1366.0,
   "y": 738.0,
   "w": 184,
   "h": 56
  },
  {
   "id": "h_beyond",
   "region": "heavy",
   "label": "Why neutrons\nbeyond iron",
   "text": "Beyond iron, fusion no longer releases energy and Coulomb barriers become too high. The observed abundances fall far more slowly than charged-particle reactions could explain, so the heavy elements must come from neutron captures.",
   "refs": [
    [
     6,
     "beyond"
    ]
   ],
   "sources": [],
   "future": false,
   "x": 1726.0,
   "y": 394.0,
   "w": 184,
   "h": 56
  },
  {
   "id": "h_r",
   "region": "heavy",
   "label": "The r-process",
   "text": "Rapid neutron capture: in huge neutron fluxes, captures are faster than β decays, so the path runs far into neutron-rich nuclei, which then decay back to stability. Sites: core-collapse supernovae and neutron-star mergers.",
   "refs": [
    [
     6,
     "sr"
    ],
    [
     6,
     "chart"
    ]
   ],
   "sources": [],
   "future": false,
   "x": 1934.0,
   "y": 394.0,
   "w": 184,
   "h": 56
  },
  {
   "id": "h_macs",
   "region": "heavy",
   "label": "Neutron capture\ncross-sections at 30 keV",
   "text": "Capture cross-sections averaged over a Maxwell–Boltzmann distribution at kT = 30 keV, typical of the s-process. They are measured with accelerator neutron sources.",
   "refs": [
    [
     6,
     "macs"
    ]
   ],
   "sources": [],
   "future": false,
   "x": 1726.0,
   "y": 537.3,
   "w": 184,
   "h": 56
  },
  {
   "id": "h_s",
   "region": "heavy",
   "label": "The s-process",
   "text": "Slow neutron capture: each unstable nucleus β-decays before it can capture another neutron, so the path follows the valley of stability from iron to bismuth. Site: AGB stars.",
   "refs": [
    [
     6,
     "sr"
    ],
    [
     6,
     "chart"
    ]
   ],
   "sources": [],
   "future": false,
   "x": 1726.0,
   "y": 680.7,
   "w": 184,
   "h": 56
  },
  {
   "id": "h_p",
   "region": "heavy",
   "label": "p-nuclei",
   "text": "About 35 proton-rich nuclides, from ⁷⁴Se to ¹⁹⁶Hg, that neither the s- nor the r-process can reach. They are 10–1000 times rarer than their neighbours; their origin is still not fully understood.",
   "refs": [
    [
     6,
     "chart"
    ]
   ],
   "sources": [],
   "future": false,
   "x": 1934.0,
   "y": 680.7,
   "w": 184,
   "h": 56
  },
  {
   "id": "l_acc",
   "region": "lab",
   "label": "Accelerators",
   "text": "Van de Graaff, Cockcroft–Walton, tandem, cyclotron and linear accelerators produce the ion beams for nuclear astrophysics.",
   "refs": [
    [
     7,
     "accelerators"
    ]
   ],
   "sources": [],
   "future": false,
   "x": 22.0,
   "y": 1076.0,
   "w": 184,
   "h": 56
  },
  {
   "id": "l_beam",
   "region": "lab",
   "label": "Beams and energy\ncalibration",
   "text": "A beam needs high current, a stable and precisely known energy and a small energy spread. Because σ falls so steeply at low energy, a small error in beam energy gives a large error in σ. Narrow resonances calibrate the energy.",
   "refs": [
    [
     7,
     "beams"
    ],
    [
     7,
     "accuracy"
    ]
   ],
   "sources": [],
   "future": false,
   "x": 261.0,
   "y": 1076.0,
   "w": 184,
   "h": 56
  },
  {
   "id": "l_target",
   "region": "lab",
   "label": "Targets, backings\nand contaminants",
   "text": "The target nuclei sit on a backing in a chamber. Purity, thickness and stability matter, and contaminants can produce more background than the tiny signal.",
   "refs": [
    [
     7,
     "targets"
    ],
    [
     7,
     "contaminants"
    ]
   ],
   "sources": [],
   "future": false,
   "x": 500.0,
   "y": 1076.0,
   "w": 184,
   "h": 56
  },
  {
   "id": "l_yield",
   "region": "lab",
   "label": "Yield → cross-section",
   "text": "Count the reaction products (often γ rays), correct for detector efficiency, and divide by the number of beam particles and target nuclei: this gives σ at the beam energy.",
   "refs": [
    [
     7,
     "yield"
    ]
   ],
   "sources": [],
   "future": false,
   "x": 739.0,
   "y": 1076.0,
   "w": 184,
   "h": 56
  },
  {
   "id": "l_kin",
   "region": "lab",
   "label": "Kinematics: lab and\ncentre-of-mass",
   "text": "Energies and angles in the laboratory differ from the centre-of-mass frame used for σ, S and rates. In radiative capture the γ-ray energy also contains Doppler and recoil terms.",
   "refs": [
    [
     8,
     "kinlab"
    ],
    [
     8,
     "capture"
    ],
    [
     8,
     "labcm"
    ]
   ],
   "sources": [],
   "future": false,
   "x": 978.0,
   "y": 1076.0,
   "w": 184,
   "h": 56
  },
  {
   "id": "l_direct",
   "region": "lab",
   "label": "Direct and indirect\nmeasurements",
   "text": "A direct measurement studies the reaction itself, as close to the Gamow window as possible. When that is impossible, indirect methods use a different reaction.",
   "refs": [
    [
     7,
     "experiments"
    ]
   ],
   "sources": [],
   "future": false,
   "x": 1217.0,
   "y": 1076.0,
   "w": 184,
   "h": 56
  },
  {
   "id": "l_indirect",
   "region": "lab",
   "label": "Indirect methods\nand facilities",
   "text": "Coulomb dissociation, the Trojan Horse method, ANC from transfer reactions, time-inverse reactions and β-delayed particle emission extract stellar information from higher-energy reactions. They usually need direct data to normalise them.",
   "refs": [
    [
     8,
     "indirect"
    ]
   ],
   "sources": [],
   "future": false,
   "x": 1456.0,
   "y": 1076.0,
   "w": 184,
   "h": 56
  },
  {
   "id": "l_act",
   "region": "lab",
   "label": "The activation\nmethod",
   "text": "Instead of the prompt γ rays, count the decays of the radioactive product after irradiation. This avoids complicated γ cascades and much of the beam-induced background.",
   "refs": [
    [
     8,
     "activation"
    ]
   ],
   "sources": [],
   "future": false,
   "x": 1695.0,
   "y": 1076.0,
   "w": 184,
   "h": 56
  },
  {
   "id": "l_matter",
   "region": "lab",
   "label": "Radiation in matter",
   "text": "Charged particles lose energy gradually; γ rays interact by the photoelectric effect, Compton scattering and pair production; neutrons by scattering and absorption. This decides how each detector works.",
   "refs": [
    [
     7,
     "matter"
    ],
    [
     8,
     "gammaint"
    ]
   ],
   "sources": [],
   "future": false,
   "x": 22.0,
   "y": 1161.0,
   "w": 184,
   "h": 56
  },
  {
   "id": "l_gas",
   "region": "lab",
   "label": "Gas-filled detectors",
   "text": "Radiation ionises the gas and the charge is collected: ionisation chambers, proportional counters and Geiger counters, depending on the voltage.",
   "refs": [
    [
     7,
     "gasdet"
    ],
    [
     7,
     "ionchamber"
    ]
   ],
   "sources": [],
   "future": false,
   "x": 261.0,
   "y": 1161.0,
   "w": 184,
   "h": 56
  },
  {
   "id": "l_scint",
   "region": "lab",
   "label": "Scintillators and\nphotomultipliers",
   "text": "Crystals such as NaI(Tl) and LaBr₃:Ce turn deposited energy into light, which a photomultiplier converts into an electrical pulse. Efficient, but with modest energy resolution.",
   "refs": [
    [
     7,
     "scintillators"
    ],
    [
     8,
     "inorganic"
    ],
    [
     8,
     "halides"
    ]
   ],
   "sources": [],
   "future": false,
   "x": 500.0,
   "y": 1161.0,
   "w": 184,
   "h": 56
  },
  {
   "id": "l_semi",
   "region": "lab",
   "label": "Resolution and\nsemiconductor detectors",
   "text": "Energy resolution depends on how many charge carriers a particle creates (Fano factor). Silicon and germanium detectors create many, so they resolve close γ-ray lines.",
   "refs": [
    [
     8,
     "resolution"
    ],
    [
     8,
     "semicond"
    ]
   ],
   "sources": [],
   "future": false,
   "x": 739.0,
   "y": 1161.0,
   "w": 184,
   "h": 56
  },
  {
   "id": "l_gresp",
   "region": "lab",
   "label": "γ-ray detector\nresponse",
   "text": "A spectrum of mono-energetic γ rays shows a full-energy peak, a Compton continuum and edge, and escape peaks, in proportions that depend on detector size.",
   "refs": [
    [
     8,
     "gammaint"
    ],
    [
     8,
     "response"
    ]
   ],
   "sources": [],
   "future": false,
   "x": 978.0,
   "y": 1161.0,
   "w": 184,
   "h": 56
  },
  {
   "id": "l_eff",
   "region": "lab",
   "label": "Efficiency and\ncalibration sources",
   "text": "Only part of the emitted radiation is counted: solid angle times intrinsic peak efficiency. Radioactive sources with known emission rates calibrate the detectors.",
   "refs": [
    [
     7,
     "efficiency"
    ],
    [
     7,
     "sources"
    ]
   ],
   "sources": [],
   "future": false,
   "x": 1217.0,
   "y": 1161.0,
   "w": 184,
   "h": 56
  },
  {
   "id": "l_ndet",
   "region": "lab",
   "label": "Neutron detectors",
   "text": "Neutrons are seen only through the charged particles they release: ¹⁰B, ⁶Li and ³He capture for slow neutrons, proton recoil for fast ones.",
   "refs": [
    [
     8,
     "neutrondet"
    ]
   ],
   "sources": [],
   "future": false,
   "x": 1456.0,
   "y": 1161.0,
   "w": 184,
   "h": 56
  },
  {
   "id": "l_nbeam",
   "region": "lab",
   "label": "Neutron beams and\ntime of flight",
   "text": "Neutrons cannot be accelerated: they are made in reactions, then moderated. Their energy is measured from the time they take to fly a known distance.",
   "refs": [
    [
     7,
     "neutrons"
    ],
    [
     8,
     "tof"
    ]
   ],
   "sources": [],
   "future": false,
   "x": 1695.0,
   "y": 1161.0,
   "w": 184,
   "h": 56
  },
  {
   "id": "f_cnonu",
   "region": "obs",
   "label": "CNO neutrinos\nfrom the Sun",
   "text": "In 2020 the Borexino experiment, deep under the Gran Sasso mountain in Italy, reported the first detection of neutrinos from the CNO cycle in the Sun, where CNO burning supplies only about 1 % of the energy. Their flux depends on the Sun's C, N and O content, so they can measure the solar metallicity.",
   "refs": [],
   "sources": [
    [
     "Borexino Collaboration, Nature (2020): Experimental evidence of neutrinos produced in the CNO fusion cycle in the Sun",
     "https://doi.org/10.1038/s41586-020-2934-0"
    ]
   ],
   "future": true,
   "x": 1062.0,
   "y": 58.0,
   "w": 184,
   "h": 56
  },
  {
   "id": "f_cosi",
   "region": "obs",
   "label": "COSI: mapping\nnuclear γ-ray lines",
   "text": "NASA's Compton Spectrometer and Imager (planned launch 2027) will survey the sky at 0.2–5 MeV with germanium detectors. It is designed to image ²⁶Al more sensitively than before, make the first map of ⁶⁰Fe and search for ⁴⁴Ti in young supernova remnants.",
   "refs": [],
   "sources": [
    [
     "NASA Science, COSI mission page",
     "https://science.nasa.gov/mission/cosi/"
    ],
    [
     "The Compton Spectrometer and Imager Project for MeV Astronomy, arXiv:2109.10403",
     "https://arxiv.org/abs/2109.10403"
    ]
   ],
   "future": true,
   "x": 1270.0,
   "y": 142.0,
   "w": 184,
   "h": 56
  },
  {
   "id": "f_li",
   "region": "early",
   "label": "The cosmological\nlithium problem",
   "text": "Big Bang nucleosynthesis predicts about three times more ⁷Li than is seen in old, metal-poor stars. Whether stars destroyed it, a nuclear rate is wrong or new physics is involved is still open.",
   "refs": [],
   "sources": [
    [
     "Introduction to Big Bang Nucleosynthesis and Modern Cosmology, arXiv:1706.03138",
     "https://arxiv.org/abs/1706.03138"
    ],
    [
     "Cosmological Solutions to the Lithium Problem, arXiv:1909.01245",
     "https://arxiv.org/abs/1909.01245"
    ]
   ],
   "future": true,
   "x": 1934.0,
   "y": 142.0,
   "w": 184,
   "h": 56
  },
  {
   "id": "f_reaclib",
   "region": "theory",
   "label": "Reaction-rate libraries\nand network codes",
   "text": "Measured and calculated rates are collected in public libraries, such as JINA REACLIB, in a standard fitted form, and fed to network codes that follow thousands of nuclei in stellar models.",
   "refs": [],
   "sources": [
    [
     "R. H. Cyburt et al., ApJS 189, 240 (2010): The JINA REACLIB database",
     "https://doi.org/10.1088/0067-0049/189/1/240"
    ]
   ],
   "future": true,
   "x": 590.0,
   "y": 824.0,
   "w": 184,
   "h": 56
  },
  {
   "id": "f_c12",
   "region": "burn",
   "label": "¹²C(α,γ)¹⁶O: the\n'holy grail'",
   "text": "This rate has long been called the holy grail of nuclear astrophysics: it sets the C/O ratio and so the later evolution of massive stars, yet it is too small to measure in the Gamow window. A total uncertainty of about 10 % is the goal.",
   "refs": [],
   "sources": [
    [
     "R. J. deBoer et al., Rev. Mod. Phys. 89, 035007 (2017): The ¹²C(α,γ)¹⁶O reaction and its implications for stellar helium burning",
     "https://doi.org/10.1103/RevModPhys.89.035007"
    ],
    [
     "The ¹²C(α,γ)¹⁶O reaction, in the laboratory and in the stars, Eur. Phys. J. A 61, 70 (2025)",
     "https://doi.org/10.1140/epja/s10050-025-01537-1"
    ]
   ],
   "future": true,
   "x": 1158.0,
   "y": 824.0,
   "w": 184,
   "h": 56
  },
  {
   "id": "f_kilonova",
   "region": "heavy",
   "label": "Neutron-star mergers\nand kilonovae",
   "text": "In 2017 the gravitational-wave event GW170817 came with a 'kilonova': light powered by the radioactive decay of freshly made heavy nuclei. It was the first direct observation of r-process nucleosynthesis at a known site.",
   "refs": [],
   "sources": [
    [
     "D. Kasen et al., Nature 551, 80 (2017): Origin of the heavy elements in binary neutron-star mergers from a gravitational-wave event",
     "https://doi.org/10.1038/nature24453"
    ]
   ],
   "future": true,
   "x": 1934.0,
   "y": 537.3,
   "w": 184,
   "h": 56
  },
  {
   "id": "f_iproc",
   "region": "heavy",
   "label": "The i-process",
   "text": "An intermediate neutron-capture process, with neutron densities of roughly 10¹³–10¹⁶ cm⁻³, between the s- and r-processes. It is invoked to explain stars whose heavy-element patterns fit neither process alone.",
   "refs": [],
   "sources": [
    [
     "The intermediate neutron capture process. V. The i-process in AGB stars with overshoot, arXiv:2402.10284",
     "https://arxiv.org/abs/2402.10284"
    ]
   ],
   "future": true,
   "x": 1726.0,
   "y": 824.0,
   "w": 184,
   "h": 56
  },
  {
   "id": "f_pproc",
   "region": "heavy",
   "label": "Origin of the\np-nuclei",
   "text": "The favoured explanation is photodisintegration of existing heavy nuclei in the hot layers of exploding massive stars (the γ process), but it does not reproduce all p-nuclei, and other sites are studied.",
   "refs": [],
   "sources": [
    [
     "M. Arnould and S. Goriely, Phys. Rep. 384, 1 (2003): The p-process of stellar nucleosynthesis",
     "https://doi.org/10.1016/S0370-1573(03)00242-4"
    ]
   ],
   "future": true,
   "x": 1934.0,
   "y": 824.0,
   "w": 184,
   "h": 56
  },
  {
   "id": "f_underground",
   "region": "lab",
   "label": "Underground\naccelerators",
   "text": "Rock shields detectors from cosmic rays. LUNA under Gran Sasso (Italy, since 1991) and JUNA in the China Jinping laboratory measure tiny cross-sections at or near the Gamow window; the new 3.5 MV Bellotti Ion Beam Facility at Gran Sasso is opening helium- and carbon-burning reactions to underground study.",
   "refs": [],
   "sources": [
    [
     "F. Ferraro (LUNA), Acta Phys. Pol. B 49, 429 (2018): Underground nuclear astrophysics at LUNA",
     "https://doi.org/10.5506/APhysPolB.49.429"
    ],
    [
     "M. Junker et al., Front. Phys. 11, 1291113 (2023): The deep underground Bellotti Ion Beam Facility",
     "https://doi.org/10.3389/fphy.2023.1291113"
    ],
    [
     "W. Liu et al., EPJ Web Conf. 260, 08001 (2022): Commissioning of JUNA in China",
     "https://doi.org/10.1051/epjconf/202226008001"
    ]
   ],
   "future": true,
   "x": 1934.0,
   "y": 1076.0,
   "w": 184,
   "h": 56
  },
  {
   "id": "f_ntof",
   "region": "lab",
   "label": "n_TOF at CERN",
   "text": "A spallation neutron source with a flight path of about 185 m, where neutron-capture cross-sections for the s-process are measured by time of flight, now including radioactive samples.",
   "refs": [],
   "sources": [
    [
     "The n_TOF Collaboration, Eur. Phys. J. A 61, 105 (2025): Neutron capture measurements for s-process nucleosynthesis",
     "https://doi.org/10.1140/epja/s10050-025-01563-z"
    ]
   ],
   "future": true,
   "x": 1934.0,
   "y": 1161.0,
   "w": 184,
   "h": 56
  },
  {
   "id": "f_rib",
   "region": "lab",
   "label": "Rare-isotope\nbeam facilities",
   "text": "Facilities such as FRIB (Michigan, USA; first experiments in 2022) make beams of short-lived nuclei to measure the masses, half-lives and reactions of nuclei on the r-process path that cannot be made into targets.",
   "refs": [],
   "sources": [
    [
     "R. Surman and M. Mumpower, EPJ Web Conf. 178, 04002 (2018): Masses and lifetimes for r-process nucleosynthesis: FRIB outlook",
     "https://doi.org/10.1051/epjconf/201817804002"
    ]
   ],
   "future": true,
   "x": 1456.0,
   "y": 1246.0,
   "w": 184,
   "h": 56
  },
  {
   "id": "f_frena",
   "region": "lab",
   "label": "Nuclear astrophysics\nin India: FRENA",
   "text": "FRENA, a 3 MV high-current Tandetron at the Saha Institute of Nuclear Physics, Kolkata, is India's first accelerator dedicated to nuclear astrophysics; its first (calibration) experiment ran in May 2022. Nuclear-physics experiments in India also run at accelerator centres such as IUAC (New Delhi), TIFR (Mumbai) and VECC (Kolkata).",
   "refs": [],
   "sources": [
    [
     "FRENA, a facility for research in experimental nuclear astrophysics at SINP, Kolkata, EPJ Web Conf. 297, 01002 (2024)",
     "https://doi.org/10.1051/epjconf/202429701002"
    ],
    [
     "C. Basu et al., First (calibration) experiment using proton beam from FRENA at SINP, arXiv:2402.03344",
     "https://arxiv.org/abs/2402.03344"
    ]
   ],
   "future": true,
   "x": 22.0,
   "y": 1246.0,
   "w": 184,
   "h": 56
  }
 ],
 "edges": [
  {
   "a": "q_goals",
   "b": "f_mass",
   "verb": "led historically to",
   "why": "The search for the Sun's energy source led through Aston's precise masses to the idea that fusing hydrogen into helium releases energy.",
   "path": [
    [
     20.0,
     106.0
    ],
    [
     20.0,
     126
    ],
    [
     6,
     126
    ],
    [
     6,
     378
    ],
    [
     20,
     378
    ],
    [
     20,
     402.0
    ]
   ]
  },
  {
   "a": "q_goals",
   "b": "t_barrier",
   "verb": "ran into the puzzle of",
   "why": "If fusion powers the Sun, how do nuclei overcome their repulsion at solar temperatures? Tunnelling solved the puzzle.",
   "path": [
    [
     20.0,
     106.0
    ],
    [
     20.0,
     126
    ],
    [
     6,
     126
    ],
    [
     6,
     222
    ],
    [
     348,
     222
    ],
    [
     348,
     468
    ],
    [
     380.0,
     468
    ],
    [
     380.0,
     488.0
    ]
   ]
  },
  {
   "a": "o_tc",
   "b": "q_goals",
   "verb": "proves elements are made in stars, answering",
   "why": "Technetium has no stable isotope, so Tc in a star's atmosphere must have been made in that star.",
   "path": [
    [
     852.0,
     190.0
    ],
    [
     852.0,
     210
    ],
    [
     840,
     210
    ],
    [
     840,
     228
    ],
    [
     0,
     228
    ],
    [
     0,
     126
    ],
    [
     20.0,
     126
    ],
    [
     20.0,
     106.0
    ]
   ]
  },
  {
   "a": "o_al26",
   "b": "q_goals",
   "verb": "proves nucleosynthesis is going on now, answering",
   "why": "²⁶Al decays in under a million years, so the ²⁶Al seen today was made recently.",
   "path": [
    [
     1060.0,
     190.0
    ],
    [
     1060.0,
     210
    ],
    [
     1056,
     210
    ],
    [
     1056,
     240
    ],
    [
     426,
     240
    ],
    [
     426,
     126
    ],
    [
     208.0,
     126
    ],
    [
     208.0,
     106.0
    ]
   ]
  },
  {
   "a": "o_nu",
   "b": "q_goals",
   "verb": "proves fusion is running in the Sun, answering",
   "why": "Neutrinos leave the core directly, so they show the reactions happening there now.",
   "path": [
    [
     852.0,
     66.0
    ],
    [
     852.0,
     42
    ],
    [
     840,
     42
    ],
    [
     840,
     0
    ],
    [
     6,
     0
    ],
    [
     6,
     42
    ],
    [
     20.0,
     42
    ],
    [
     20.0,
     66.0
    ]
   ]
  },
  {
   "a": "o_sn",
   "b": "q_goals",
   "verb": "proves explosions make new nuclei, answering",
   "why": "The light curve follows the decay of freshly made ⁵⁶Ni and ⁵⁶Co.",
   "path": [
    [
     1268.0,
     66.0
    ],
    [
     1268.0,
     42
    ],
    [
     1260,
     42
    ],
    [
     1260,
     6
    ],
    [
     342,
     6
    ],
    [
     342,
     0
    ],
    [
     6,
     0
    ],
    [
     6,
     42
    ],
    [
     20.0,
     42
    ],
    [
     20.0,
     66.0
    ]
   ]
  },
  {
   "a": "o_tools",
   "b": "o_stars",
   "verb": "measure the light, spectra and distances of",
   "why": "Brightness, spectra and parallax distances give luminosities, temperatures and masses.",
   "path": [
    [
     416.0,
     84
    ],
    [
     436.0,
     84
    ]
   ]
  },
  {
   "a": "o_tools",
   "b": "o_al26",
   "verb": "include the space γ-ray telescopes that detect",
   "why": "The 1809 keV line is absorbed by the atmosphere, so it is observed from satellites.",
   "path": [
    [
     416.0,
     66.0
    ],
    [
     416.0,
     42
    ],
    [
     426,
     42
    ],
    [
     426,
     30
    ],
    [
     1050,
     30
    ],
    [
     1050,
     126
    ],
    [
     1060.0,
     126
    ],
    [
     1060.0,
     150.0
    ]
   ]
  },
  {
   "a": "o_stars",
   "b": "o_hr",
   "verb": "are organised by",
   "why": "Plotting luminosity against temperature sorts stars into the main sequence, giants and white dwarfs.",
   "path": [
    [
     624.0,
     66.0
    ],
    [
     624.0,
     42
    ],
    [
     644.0,
     42
    ],
    [
     644.0,
     66.0
    ]
   ]
  },
  {
   "a": "o_galaxy",
   "b": "o_cycle",
   "verb": "is where stars and gas exchange matter in",
   "why": "Stars form from the interstellar medium of a galaxy and return matter to it.",
   "path": [
    [
     208.0,
     150.0
    ],
    [
     208.0,
     126
    ],
    [
     228.0,
     126
    ],
    [
     228.0,
     150.0
    ]
   ]
  },
  {
   "a": "o_cycle",
   "b": "o_metal",
   "verb": "raises, generation by generation,",
   "why": "Each generation of stars forms from gas enriched by the previous one.",
   "path": [
    [
     416.0,
     168
    ],
    [
     436.0,
     168
    ]
   ]
  },
  {
   "a": "o_sn",
   "b": "o_cycle",
   "verb": "returns processed matter to",
   "why": "Supernovae eject the elements made in the star and in the explosion.",
   "path": [
    [
     1268.0,
     66.0
    ],
    [
     1268.0,
     42
    ],
    [
     1254,
     42
    ],
    [
     1254,
     24
    ],
    [
     426,
     24
    ],
    [
     426,
     126
    ],
    [
     416.0,
     126
    ],
    [
     416.0,
     150.0
    ]
   ]
  },
  {
   "a": "e_hubble",
   "b": "e_bbn",
   "verb": "points back to the hot start where",
   "why": "An expanding universe that cools from a hot, dense state allows nuclei to form in the first minutes.",
   "path": [
    [
     1912.0,
     106.0
    ],
    [
     1912.0,
     126
    ],
    [
     1932.0,
     126
    ],
    [
     1932.0,
     106.0
    ]
   ]
  },
  {
   "a": "e_bbn",
   "b": "o_abund",
   "verb": "provides the hydrogen and helium that dominate",
   "why": "Almost all hydrogen and most helium date from the first minutes.",
   "path": [
    [
     2120.0,
     106.0
    ],
    [
     2120.0,
     126
    ],
    [
     2142,
     126
    ],
    [
     2142,
     252
    ],
    [
     822,
     252
    ],
    [
     822,
     210
    ],
    [
     820.0,
     210
    ],
    [
     820.0,
     200.0
    ]
   ]
  },
  {
   "a": "e_spall",
   "b": "o_abund",
   "verb": "explains the Li–Be–B dip in",
   "why": "Spallation makes small amounts of Li, Be and B that stars cannot keep.",
   "path": [
    [
     1724.0,
     190.0
    ],
    [
     1724.0,
     210
    ],
    [
     1710,
     210
    ],
    [
     1710,
     228
    ],
    [
     834,
     228
    ],
    [
     834,
     210
    ],
    [
     832.0,
     210
    ],
    [
     832.0,
     190.0
    ]
   ]
  },
  {
   "a": "o_metal",
   "b": "b_cno",
   "verb": "decides how much catalyst is available to",
   "why": "The CNO cycles need carbon, nitrogen and oxygen from earlier generations.",
   "path": [
    [
     624.0,
     190.0
    ],
    [
     624.0,
     210
    ],
    [
     636,
     210
    ],
    [
     636,
     330
    ],
    [
     1032,
     330
    ],
    [
     1032,
     558
    ],
    [
     1156.0,
     558
    ],
    [
     1156.0,
     574.0
    ]
   ]
  },
  {
   "a": "o_hr",
   "b": "b_stages",
   "verb": "is explained by",
   "why": "Each region of the diagram corresponds to a burning stage inside the star.",
   "path": [
    [
     832.0,
     106.0
    ],
    [
     832.0,
     126
    ],
    [
     1050,
     126
    ],
    [
     1050,
     390
    ],
    [
     1156.0,
     390
    ],
    [
     1156.0,
     402.0
    ]
   ]
  },
  {
   "a": "f_mass",
   "b": "f_q",
   "verb": "is turned into energy bookkeeping by",
   "why": "The Q-value is the mass difference between initial and final nuclei times c².",
   "path": [
    [
     114,
     452.0
    ],
    [
     114,
     535.3
    ]
   ]
  },
  {
   "a": "f_mass",
   "b": "h_beyond",
   "verb": "explains why fusion stops paying off at iron, leading to",
   "why": "Binding energy per nucleon peaks near iron, so building heavier nuclei by fusion costs energy.",
   "path": [
    [
     208,
     402.0
    ],
    [
     208,
     378
    ],
    [
     222,
     378
    ],
    [
     222,
     312
    ],
    [
     1710,
     312
    ],
    [
     1710,
     378
    ],
    [
     1724.0,
     378
    ],
    [
     1724.0,
     402.0
    ]
   ]
  },
  {
   "a": "f_q",
   "b": "b_energy",
   "verb": "sets the energy released per reaction in",
   "why": "Energy production is Q times the number of reactions per gram per second.",
   "path": [
    [
     208,
     545.3
    ],
    [
     208,
     522
    ],
    [
     330,
     522
    ],
    [
     330,
     324
    ],
    [
     1488,
     324
    ],
    [
     1488,
     392.0
    ]
   ]
  },
  {
   "a": "f_q",
   "b": "t_inverse",
   "verb": "sets the forward/inverse balance in",
   "why": "The rate ratio of inverse to forward reaction contains e^(−Q/kT).",
   "path": [
    [
     208,
     585.3
    ],
    [
     208,
     606
    ],
    [
     342,
     606
    ],
    [
     342,
     726
    ],
    [
     588.0,
     726
    ],
    [
     588.0,
     746.0
    ]
   ]
  },
  {
   "a": "f_gaps",
   "b": "b_hoyle",
   "verb": "force carbon to be made by",
   "why": "With no stable nucleus at A = 5 or 8, carbon needs the two-step triple-α process.",
   "path": [
    [
     208,
     728.7
    ],
    [
     208,
     750
    ],
    [
     294,
     750
    ],
    [
     294,
     924
    ],
    [
     1578,
     924
    ],
    [
     1578,
     714
    ],
    [
     1566,
     714
    ],
    [
     1566,
     700.0
    ],
    [
     1552.0,
     700.0
    ]
   ]
  },
  {
   "a": "f_shell",
   "b": "t_resonance",
   "verb": "supplies the levels, spins and widths of",
   "why": "Resonances are states of the compound nucleus; their properties come from nuclear structure.",
   "path": [
    [
     208,
     832.0
    ],
    [
     208,
     810
    ],
    [
     354,
     810
    ],
    [
     354,
     720
    ],
    [
     380.0,
     720
    ],
    [
     380.0,
     700.0
    ]
   ]
  },
  {
   "a": "f_shell",
   "b": "b_c12ag",
   "verb": "explains, through spin and parity, the blocking in",
   "why": "The ²⁰Ne state near the α + ¹⁶O threshold has unnatural parity (2⁻), so α capture on ¹⁶O is blocked.",
   "path": [
    [
     208,
     872.0
    ],
    [
     208,
     894
    ],
    [
     222,
     894
    ],
    [
     222,
     918
    ],
    [
     1134,
     918
    ],
    [
     1134,
     810
    ],
    [
     1156.0,
     810
    ],
    [
     1156.0,
     786.0
    ]
   ]
  },
  {
   "a": "f_shell",
   "b": "o_abund",
   "verb": "explains, through magic neutron numbers, the double peaks of",
   "why": "Closed neutron shells (N = 50, 82, 126) make the peaks beyond iron.",
   "path": [
    [
     208,
     832.0
    ],
    [
     208,
     810
    ],
    [
     234,
     810
    ],
    [
     234,
     252
    ],
    [
     630,
     252
    ],
    [
     630,
     210
    ],
    [
     644.0,
     210
    ],
    [
     644.0,
     190.0
    ]
   ]
  },
  {
   "a": "t_xs",
   "b": "t_rate",
   "verb": "averaged over the energy distribution gives",
   "why": "⟨σv⟩ is σ(E) times speed, averaged over the Maxwell–Boltzmann distribution.",
   "path": [
    [
     568.0,
     442.0
    ],
    [
     568.0,
     462
    ],
    [
     796.0,
     462
    ],
    [
     796.0,
     442.0
    ]
   ]
  },
  {
   "a": "t_mb",
   "b": "t_rate",
   "verb": "supplies the energy distribution in",
   "why": "The rate integral weights σ(E) by the Maxwell–Boltzmann factor E e^(−E/kT).",
   "path": [
    [
     776.0,
     420
    ],
    [
     796.0,
     420
    ]
   ]
  },
  {
   "a": "t_mb",
   "b": "t_gamow",
   "verb": "supplies the high-energy cut-off of",
   "why": "Few nuclei have energies far above kT.",
   "path": [
    [
     776.0,
     442.0
    ],
    [
     776.0,
     462
    ],
    [
     786,
     462
    ],
    [
     786,
     468
    ],
    [
     796.0,
     468
    ],
    [
     796.0,
     488.0
    ]
   ]
  },
  {
   "a": "t_barrier",
   "b": "t_tunnel",
   "verb": "is crossed only by",
   "why": "Classically forbidden, the barrier is passed by quantum tunnelling.",
   "path": [
    [
     568.0,
     488.0
    ],
    [
     568.0,
     468
    ],
    [
     588.0,
     468
    ],
    [
     588.0,
     488.0
    ]
   ]
  },
  {
   "a": "t_tunnel",
   "b": "t_gamow",
   "verb": "supplies the low-energy cut-off of",
   "why": "Tunnelling becomes hopeless at low energies.",
   "path": [
    [
     776.0,
     510
    ],
    [
     796.0,
     510
    ]
   ]
  },
  {
   "a": "t_tunnel",
   "b": "t_sfactor",
   "verb": "is factored out of σ(E) to define",
   "why": "Dividing out e^(−2πη)/E leaves the slowly varying S(E).",
   "path": [
    [
     684,
     538.0
    ],
    [
     684,
     564.0
    ]
   ]
  },
  {
   "a": "t_sfactor",
   "b": "t_gamow",
   "verb": "is needed at E₀ in",
   "why": "The rate depends on S evaluated across the Gamow window.",
   "path": [
    [
     776.0,
     574.0
    ],
    [
     776.0,
     552
    ],
    [
     796.0,
     552
    ],
    [
     796.0,
     528.0
    ]
   ]
  },
  {
   "a": "t_gamow",
   "b": "t_rate",
   "verb": "fixes the energy window that dominates",
   "why": "Almost all of ⟨σv⟩ comes from energies near E₀ ± Δ/2.",
   "path": [
    [
     888,
     478.0
    ],
    [
     888,
     452.0
    ]
   ]
  },
  {
   "a": "t_gamow",
   "b": "t_tdep",
   "verb": "makes the rate very sensitive to temperature:",
   "why": "E₀ and the peak height both change strongly with T.",
   "path": [
    [
     888,
     538.0
    ],
    [
     888,
     564.0
    ]
   ]
  },
  {
   "a": "t_gamow",
   "b": "b_stages",
   "verb": "falls steeply with the charges, setting the order of",
   "why": "Reactions with the smallest Z₁Z₂ dominate and use up their fuel first.",
   "path": [
    [
     984.0,
     488.0
    ],
    [
     984.0,
     468
    ],
    [
     1146,
     468
    ],
    [
     1146,
     462
    ],
    [
     1156.0,
     462
    ],
    [
     1156.0,
     442.0
    ]
   ]
  },
  {
   "a": "t_gamow",
   "b": "b_ppreac",
   "verb": "puts the solar p + p reactions at E₀ ≈ 6 keV in",
   "why": "At 15 million K the Gamow peak for p + p lies near 6 keV, far below the barrier.",
   "path": [
    [
     984.0,
     510
    ],
    [
     1156.0,
     510
    ]
   ]
  },
  {
   "a": "t_gamow",
   "b": "l_direct",
   "verb": "tells experimenters to aim near E₀ in",
   "why": "The ideal measurement is made inside the Gamow window.",
   "path": [
    [
     984.0,
     528.0
    ],
    [
     984.0,
     552
    ],
    [
     1122,
     552
    ],
    [
     1122,
     1044
    ],
    [
     1212,
     1044
    ],
    [
     1212,
     1062
    ],
    [
     1215.0,
     1062
    ],
    [
     1215.0,
     1084.0
    ]
   ]
  },
  {
   "a": "t_screen",
   "b": "t_sfactor",
   "verb": "distorts laboratory data on",
   "why": "Atomic electrons raise the measured cross-section at the lowest energies.",
   "path": [
    [
     568.0,
     574.0
    ],
    [
     568.0,
     552
    ],
    [
     588.0,
     552
    ],
    [
     588.0,
     574.0
    ]
   ]
  },
  {
   "a": "t_resonance",
   "b": "t_rate",
   "verb": "adds a narrow-resonance term to",
   "why": "A narrow resonance contributes ωγ e^(−E_R/kT) to ⟨σv⟩.",
   "path": [
    [
     380.0,
     660.0
    ],
    [
     380.0,
     636
    ],
    [
     354,
     636
    ],
    [
     354,
     336
    ],
    [
     786,
     336
    ],
    [
     786,
     378
    ],
    [
     796.0,
     378
    ],
    [
     796.0,
     402.0
    ]
   ]
  },
  {
   "a": "t_resonance",
   "b": "b_hoyle",
   "verb": "explains the speed of",
   "why": "The triple-α rate is dominated by the Hoyle-state resonance.",
   "path": [
    [
     568.0,
     700.0
    ],
    [
     568.0,
     720
    ],
    [
     582,
     720
    ],
    [
     582,
     726
    ],
    [
     1350,
     726
    ],
    [
     1350,
     720
    ],
    [
     1364.0,
     720
    ],
    [
     1364.0,
     700.0
    ]
   ]
  },
  {
   "a": "t_saha",
   "b": "b_hoyle",
   "verb": "gives the ⁸Be population used in",
   "why": "⁸Be is in equilibrium with α + α, as the Saha equation describes.",
   "path": [
    [
     776.0,
     700.0
    ],
    [
     776.0,
     720
    ],
    [
     1364.0,
     720
    ],
    [
     1364.0,
     700.0
    ]
   ]
  },
  {
   "a": "t_neutron",
   "b": "h_macs",
   "verb": "leads, at stellar temperatures, to",
   "why": "Averaging neutron capture over a Maxwell–Boltzmann distribution gives the 30 keV cross-sections.",
   "path": [
    [
     380.0,
     786.0
    ],
    [
     380.0,
     810
    ],
    [
     354,
     810
    ],
    [
     354,
     930
    ],
    [
     1692,
     930
    ],
    [
     1692,
     600
    ],
    [
     1724.0,
     600
    ],
    [
     1724.0,
     585.3
    ]
   ]
  },
  {
   "a": "t_neutron",
   "b": "h_beyond",
   "verb": "faces no barrier, which makes possible",
   "why": "Neutrons can enter even the heaviest nuclei.",
   "path": [
    [
     380.0,
     746.0
    ],
    [
     380.0,
     732
    ],
    [
     324,
     732
    ],
    [
     324,
     318
    ],
    [
     1710,
     318
    ],
    [
     1710,
     378
    ],
    [
     1724.0,
     378
    ],
    [
     1724.0,
     402.0
    ]
   ]
  },
  {
   "a": "t_inverse",
   "b": "t_photo",
   "verb": "relates radiative capture to its reverse in",
   "why": "Photodisintegration is the inverse of radiative capture.",
   "path": [
    [
     588.0,
     786.0
    ],
    [
     588.0,
     810
    ],
    [
     568.0,
     810
    ],
    [
     568.0,
     832.0
    ]
   ]
  },
  {
   "a": "t_photo",
   "b": "b_adv",
   "verb": "drives neon and silicon burning in",
   "why": "Neon burning starts with ²⁰Ne(γ,α); silicon burning rearranges nuclei through photodisintegration.",
   "path": [
    [
     568.0,
     872.0
    ],
    [
     568.0,
     894
    ],
    [
     582,
     894
    ],
    [
     582,
     906
    ],
    [
     1368,
     906
    ],
    [
     1368,
     810
    ],
    [
     1376.0,
     810
    ],
    [
     1376.0,
     796.0
    ]
   ]
  },
  {
   "a": "t_rate",
   "b": "t_network",
   "verb": "feeds the production and destruction terms of",
   "why": "Each term in dN/dt is a rate.",
   "path": [
    [
     984.0,
     442.0
    ],
    [
     984.0,
     456
    ],
    [
     1014,
     456
    ],
    [
     1014,
     726
    ],
    [
     984.0,
     726
    ],
    [
     984.0,
     746.0
    ]
   ]
  },
  {
   "a": "t_rate",
   "b": "t_lifetime",
   "verb": "sets",
   "why": "The lifetime against destruction is 1/(N⟨σv⟩).",
   "path": [
    [
     984.0,
     442.0
    ],
    [
     984.0,
     462
    ],
    [
     1008,
     462
    ],
    [
     1008,
     636
    ],
    [
     984.0,
     636
    ],
    [
     984.0,
     660.0
    ]
   ]
  },
  {
   "a": "t_rate",
   "b": "b_energy",
   "verb": "multiplied by Q gives",
   "why": "ε = Q r / ρ.",
   "path": [
    [
     984.0,
     402.0
    ],
    [
     984.0,
     378
    ],
    [
     996,
     378
    ],
    [
     996,
     336
    ],
    [
     1476,
     336
    ],
    [
     1476,
     392.0
    ]
   ]
  },
  {
   "a": "t_tdep",
   "b": "b_cno",
   "verb": "explains why hotter stars burn hydrogen mainly by",
   "why": "With Z₁Z₂ = 7 for p + ¹⁴N, the CNO rate rises much faster with temperature than p + p.",
   "path": [
    [
     984.0,
     594
    ],
    [
     1156.0,
     594
    ]
   ]
  },
  {
   "a": "t_lifetime",
   "b": "b_ppchains",
   "verb": "explains why deuterium never builds up in",
   "why": "Deuterium is destroyed by p + d within about a second.",
   "path": [
    [
     984.0,
     660.0
    ],
    [
     984.0,
     642
    ],
    [
     1128,
     642
    ],
    [
     1128,
     468
    ],
    [
     1364.0,
     468
    ],
    [
     1364.0,
     488.0
    ]
   ]
  },
  {
   "a": "t_network",
   "b": "o_abund",
   "verb": "predicts the abundances compared with",
   "why": "Network calculations with measured rates must reproduce the observed abundance curve.",
   "path": [
    [
     984.0,
     746.0
    ],
    [
     984.0,
     732
    ],
    [
     1020,
     732
    ],
    [
     1020,
     222
    ],
    [
     846,
     222
    ],
    [
     846,
     210
    ],
    [
     832.0,
     210
    ],
    [
     832.0,
     190.0
    ]
   ]
  },
  {
   "a": "b_stages",
   "b": "b_ppchains",
   "verb": "starts with the lowest barrier, hydrogen, in",
   "why": "Hydrogen has the smallest charge, so it burns first.",
   "path": [
    [
     1344.0,
     442.0
    ],
    [
     1344.0,
     462
    ],
    [
     1356,
     462
    ],
    [
     1356,
     468
    ],
    [
     1364.0,
     468
    ],
    [
     1364.0,
     488.0
    ]
   ]
  },
  {
   "a": "b_stages",
   "b": "b_adv",
   "verb": "ends with",
   "why": "Each later stage needs a hotter core and lasts a shorter time.",
   "path": [
    [
     1344.0,
     442.0
    ],
    [
     1344.0,
     462
    ],
    [
     1578,
     462
    ],
    [
     1578,
     726
    ],
    [
     1552.0,
     726
    ],
    [
     1552.0,
     746.0
    ]
   ]
  },
  {
   "a": "b_ppreac",
   "b": "b_ppchains",
   "verb": "is the slow first step of",
   "why": "Every pp chain starts with p + p → d + e⁺ + ν.",
   "path": [
    [
     1344.0,
     488.0
    ],
    [
     1344.0,
     468
    ],
    [
     1364.0,
     468
    ],
    [
     1364.0,
     488.0
    ]
   ]
  },
  {
   "a": "b_ppreac",
   "b": "o_stars",
   "verb": "sets the long life of Sun-like",
   "why": "The slowness of p + p lets the Sun burn steadily for about 10 billion years.",
   "path": [
    [
     1156.0,
     488.0
    ],
    [
     1156.0,
     474
    ],
    [
     1026,
     474
    ],
    [
     1026,
     246
    ],
    [
     426,
     246
    ],
    [
     426,
     126
    ],
    [
     436.0,
     126
    ],
    [
     436.0,
     106.0
    ]
   ]
  },
  {
   "a": "b_ppchains",
   "b": "o_nu",
   "verb": "emits the solar neutrinos seen in",
   "why": "Each chain emits neutrinos; pp-III gives the energetic ⁸B neutrinos.",
   "path": [
    [
     1552.0,
     488.0
    ],
    [
     1552.0,
     468
    ],
    [
     1578,
     468
    ],
    [
     1578,
     30
    ],
    [
     1044,
     30
    ],
    [
     1044,
     42
    ],
    [
     1040.0,
     42
    ],
    [
     1040.0,
     66.0
    ]
   ]
  },
  {
   "a": "b_ppchains",
   "b": "b_he",
   "verb": "leaves the helium ash that fuels",
   "why": "Helium from hydrogen burning becomes the fuel of the next stage.",
   "path": [
    [
     1364.0,
     528.0
    ],
    [
     1364.0,
     552
    ],
    [
     1134,
     552
    ],
    [
     1134,
     636
    ],
    [
     1156.0,
     636
    ],
    [
     1156.0,
     660.0
    ]
   ]
  },
  {
   "a": "b_cno",
   "b": "b_hotcno",
   "verb": "turns at higher temperatures into",
   "why": "Proton captures outrun the β decays of ¹³N, ¹⁷F and ¹⁸F.",
   "path": [
    [
     1344.0,
     574.0
    ],
    [
     1344.0,
     552
    ],
    [
     1364.0,
     552
    ],
    [
     1364.0,
     574.0
    ]
   ]
  },
  {
   "a": "b_hotcno",
   "b": "o_al26",
   "verb": "makes ²⁶Al, seen as",
   "why": "²⁵Mg(p,γ)²⁶Al in the MgAl cycle produces ²⁶Al.",
   "path": [
    [
     1552.0,
     574.0
    ],
    [
     1552.0,
     552
    ],
    [
     1584,
     552
    ],
    [
     1584,
     222
    ],
    [
     1260,
     222
    ],
    [
     1260,
     210
    ],
    [
     1248.0,
     210
    ],
    [
     1248.0,
     190.0
    ]
   ]
  },
  {
   "a": "b_energy",
   "b": "o_stars",
   "verb": "powers the luminosity of",
   "why": "Nuclear energy production balances the energy radiated by the star.",
   "path": [
    [
     1482,
     392.0
    ],
    [
     1482,
     18
    ],
    [
     630,
     18
    ],
    [
     630,
     42
    ],
    [
     624.0,
     42
    ],
    [
     624.0,
     66.0
    ]
   ]
  },
  {
   "a": "b_he",
   "b": "b_hoyle",
   "verb": "proceeds through",
   "why": "Helium burning starts with the triple-α process.",
   "path": [
    [
     1344.0,
     660.0
    ],
    [
     1344.0,
     636
    ],
    [
     1364.0,
     636
    ],
    [
     1364.0,
     660.0
    ]
   ]
  },
  {
   "a": "b_he",
   "b": "h_s",
   "verb": "supplies the (α,n) neutron sources for",
   "why": "¹³C(α,n)¹⁶O and ²²Ne(α,n)²⁵Mg release the neutrons of the s-process.",
   "path": [
    [
     1344.0,
     700.0
    ],
    [
     1344.0,
     720
    ],
    [
     1724.0,
     720
    ]
   ]
  },
  {
   "a": "b_hoyle",
   "b": "b_c12ag",
   "verb": "makes the carbon that is partly converted by",
   "why": "Carbon made by triple-α can capture another α particle.",
   "path": [
    [
     1364.0,
     700.0
    ],
    [
     1364.0,
     720
    ],
    [
     1350,
     720
    ],
    [
     1350,
     726
    ],
    [
     1344.0,
     726
    ],
    [
     1344.0,
     746.0
    ]
   ]
  },
  {
   "a": "b_c12ag",
   "b": "o_abund",
   "verb": "sets the C/O ratio of about 0.6 seen in",
   "why": "The ratio of the two rates decides how much carbon survives.",
   "path": [
    [
     1156.0,
     746.0
    ],
    [
     1156.0,
     732
    ],
    [
     1038,
     732
    ],
    [
     1038,
     234
    ],
    [
     828,
     234
    ],
    [
     828,
     210
    ],
    [
     820.0,
     210
    ],
    [
     820.0,
     200.0
    ]
   ]
  },
  {
   "a": "b_c12ag",
   "b": "b_adv",
   "verb": "sets the C/O mix that fuels",
   "why": "The carbon left over decides how carbon burning proceeds.",
   "path": [
    [
     1344.0,
     746.0
    ],
    [
     1344.0,
     726
    ],
    [
     1364.0,
     726
    ],
    [
     1364.0,
     746.0
    ]
   ]
  },
  {
   "a": "b_adv",
   "b": "h_beyond",
   "verb": "stops at the iron peak, leading to",
   "why": "Silicon burning ends at the iron peak, where fusion stops releasing energy.",
   "path": [
    [
     1552.0,
     746.0
    ],
    [
     1552.0,
     732
    ],
    [
     1662,
     732
    ],
    [
     1662,
     456
    ],
    [
     1710,
     456
    ],
    [
     1710,
     442.0
    ],
    [
     1724.0,
     442.0
    ]
   ]
  },
  {
   "a": "b_adv",
   "b": "o_sn",
   "verb": "builds the iron core, ending in",
   "why": "A massive star's iron core collapses; the explosion ejects ⁵⁶Ni.",
   "path": [
    [
     1552.0,
     746.0
    ],
    [
     1552.0,
     726
    ],
    [
     1590,
     726
    ],
    [
     1590,
     126
    ],
    [
     1456.0,
     126
    ],
    [
     1456.0,
     106.0
    ]
   ]
  },
  {
   "a": "h_beyond",
   "b": "h_s",
   "verb": "is carried out by",
   "why": "Slow captures in AGB stars build heavy nuclei along the valley of stability.",
   "path": [
    [
     1724.0,
     442.0
    ],
    [
     1724.0,
     462
    ],
    [
     1698,
     462
    ],
    [
     1698,
     666
    ],
    [
     1724.0,
     666
    ],
    [
     1724.0,
     688.7
    ]
   ]
  },
  {
   "a": "h_beyond",
   "b": "h_r",
   "verb": "is carried out by",
   "why": "Rapid captures in explosive sites build the neutron-rich heavy nuclei.",
   "path": [
    [
     1912.0,
     442.0
    ],
    [
     1912.0,
     462
    ],
    [
     1932.0,
     462
    ],
    [
     1932.0,
     442.0
    ]
   ]
  },
  {
   "a": "h_macs",
   "b": "h_s",
   "verb": "set the abundances along",
   "why": "Where the s-process runs steadily, nuclei with small capture cross-sections pile up.",
   "path": [
    [
     1818,
     595.3
    ],
    [
     1818,
     678.7
    ]
   ]
  },
  {
   "a": "h_s",
   "b": "o_tc",
   "verb": "makes the technetium seen in",
   "why": "Tc is made by the s-process in the red giant itself.",
   "path": [
    [
     1724.0,
     688.7
    ],
    [
     1724.0,
     672
    ],
    [
     1596,
     672
    ],
    [
     1596,
     234
    ],
    [
     1044,
     234
    ],
    [
     1044,
     210
    ],
    [
     1040.0,
     210
    ],
    [
     1040.0,
     190.0
    ]
   ]
  },
  {
   "a": "h_s",
   "b": "o_abund",
   "verb": "makes the narrow peaks and s-only nuclei of",
   "why": "s-only nuclei are shielded from r-process decays by stable isobars.",
   "path": [
    [
     1724.0,
     688.7
    ],
    [
     1724.0,
     666
    ],
    [
     1602,
     666
    ],
    [
     1602,
     264
    ],
    [
     810,
     264
    ],
    [
     810,
     200.0
    ]
   ]
  },
  {
   "a": "h_r",
   "b": "o_abund",
   "verb": "makes the shifted peaks and r-only nuclei of",
   "why": "r-process peaks lie at lower mass than s-peaks because the path runs on the neutron-rich side.",
   "path": [
    [
     2046,
     392.0
    ],
    [
     2046,
     258
    ],
    [
     816,
     258
    ],
    [
     816,
     200.0
    ]
   ]
  },
  {
   "a": "h_p",
   "b": "o_abund",
   "verb": "accounts for the rare proton-rich nuclei of",
   "why": "p-nuclei are shielded from both s- and r-paths.",
   "path": [
    [
     1932.0,
     688.7
    ],
    [
     1932.0,
     666
    ],
    [
     1920,
     666
    ],
    [
     1920,
     618
    ],
    [
     1608,
     618
    ],
    [
     1608,
     270
    ],
    [
     804,
     270
    ],
    [
     804,
     200.0
    ]
   ]
  },
  {
   "a": "l_acc",
   "b": "l_beam",
   "verb": "produce",
   "why": "The accelerator sets the beam species, energy range and current.",
   "path": [
    [
     208.0,
     1104
    ],
    [
     259.0,
     1104
    ]
   ]
  },
  {
   "a": "l_beam",
   "b": "l_yield",
   "verb": "delivers the projectiles counted in",
   "why": "The number of beam particles comes from the integrated beam current.",
   "path": [
    [
     447.0,
     1084.0
    ],
    [
     447.0,
     1062
    ],
    [
     462,
     1062
    ],
    [
     462,
     1050
    ],
    [
     726,
     1050
    ],
    [
     726,
     1062
    ],
    [
     737.0,
     1062
    ],
    [
     737.0,
     1084.0
    ]
   ]
  },
  {
   "a": "l_target",
   "b": "l_yield",
   "verb": "sets the number of target nuclei in",
   "why": "Yield is proportional to the areal density of target nuclei.",
   "path": [
    [
     686.0,
     1104
    ],
    [
     737.0,
     1104
    ]
   ]
  },
  {
   "a": "l_target",
   "b": "t_screen",
   "verb": "contains the atomic electrons that cause",
   "why": "In a lab target the nuclei sit inside atoms.",
   "path": [
    [
     498.0,
     1084.0
    ],
    [
     498.0,
     1062
    ],
    [
     486,
     1062
    ],
    [
     486,
     906
    ],
    [
     348,
     906
    ],
    [
     348,
     636
    ],
    [
     380.0,
     636
    ],
    [
     380.0,
     614.0
    ]
   ]
  },
  {
   "a": "l_yield",
   "b": "t_xs",
   "verb": "is converted into",
   "why": "σ = yield / (beam particles × target nuclei per area × efficiency).",
   "path": [
    [
     737.0,
     1084.0
    ],
    [
     737.0,
     1062
    ],
    [
     732,
     1062
    ],
    [
     732,
     912
    ],
    [
     336,
     912
    ],
    [
     336,
     462
    ],
    [
     380.0,
     462
    ],
    [
     380.0,
     442.0
    ]
   ]
  },
  {
   "a": "l_yield",
   "b": "t_sfactor",
   "verb": "gives data that are carried to stellar energies through",
   "why": "Measured σ(E) at lab energies is turned into S(E) and extrapolated to E₀.",
   "path": [
    [
     798,
     1074.0
    ],
    [
     798,
     810
    ],
    [
     786,
     810
    ],
    [
     786,
     636
    ],
    [
     776.0,
     636
    ],
    [
     776.0,
     614.0
    ]
   ]
  },
  {
   "a": "l_kin",
   "b": "t_sfactor",
   "verb": "converts lab energies to the centre-of-mass energies of",
   "why": "S-factors and rates are given in the centre-of-mass frame.",
   "path": [
    [
     1008,
     1074.0
    ],
    [
     1008,
     636
    ],
    [
     776.0,
     636
    ],
    [
     776.0,
     614.0
    ]
   ]
  },
  {
   "a": "l_direct",
   "b": "l_yield",
   "verb": "works by counting events as in",
   "why": "A direct measurement counts the products of the reaction itself.",
   "path": [
    [
     1215.0,
     1084.0
    ],
    [
     1215.0,
     1062
    ],
    [
     1206,
     1062
    ],
    [
     1206,
     1050
    ],
    [
     936,
     1050
    ],
    [
     936,
     1062
    ],
    [
     925.0,
     1062
    ],
    [
     925.0,
     1084.0
    ]
   ]
  },
  {
   "a": "l_direct",
   "b": "l_indirect",
   "verb": "is complemented, where it fails, by",
   "why": "When the cross-section is too small or the nucleus is radioactive, indirect methods help.",
   "path": [
    [
     1403.0,
     1104
    ],
    [
     1454.0,
     1104
    ]
   ]
  },
  {
   "a": "l_indirect",
   "b": "t_sfactor",
   "verb": "constrains, from higher-energy reactions,",
   "why": "Indirect methods give S-factors or resonance properties in the Gamow window.",
   "path": [
    [
     1454.0,
     1084.0
    ],
    [
     1454.0,
     1062
    ],
    [
     1446,
     1062
    ],
    [
     1446,
     912
    ],
    [
     1026,
     912
    ],
    [
     1026,
     552
    ],
    [
     776.0,
     552
    ],
    [
     776.0,
     574.0
    ]
   ]
  },
  {
   "a": "l_indirect",
   "b": "b_c12ag",
   "verb": "supplies indirect data on",
   "why": "Coulomb dissociation of ¹⁶O on lead probes ¹²C(α,γ)¹⁶O.",
   "path": [
    [
     1454.0,
     1084.0
    ],
    [
     1454.0,
     1062
    ],
    [
     1440,
     1062
    ],
    [
     1440,
     822
    ],
    [
     1356,
     822
    ],
    [
     1356,
     810
    ],
    [
     1344.0,
     810
    ],
    [
     1344.0,
     786.0
    ]
   ]
  },
  {
   "a": "l_act",
   "b": "t_xs",
   "verb": "obtains, from the product's decays,",
   "why": "Counting the decays of the product nucleus gives the number of reactions.",
   "path": [
    [
     1693.0,
     1084.0
    ],
    [
     1693.0,
     1062
    ],
    [
     1680,
     1062
    ],
    [
     1680,
     936
    ],
    [
     318,
     936
    ],
    [
     318,
     456
    ],
    [
     366,
     456
    ],
    [
     366,
     442.0
    ],
    [
     380.0,
     442.0
    ]
   ]
  },
  {
   "a": "l_matter",
   "b": "l_gas",
   "verb": "is the physics behind",
   "why": "Ionisation of the gas by charged particles.",
   "path": [
    [
     208.0,
     1188
    ],
    [
     259.0,
     1188
    ]
   ]
  },
  {
   "a": "l_matter",
   "b": "l_scint",
   "verb": "is the physics behind",
   "why": "Energy deposited in the crystal is turned into light.",
   "path": [
    [
     208.0,
     1209.0
    ],
    [
     208.0,
     1230
    ],
    [
     222,
     1230
    ],
    [
     222,
     1242
    ],
    [
     486,
     1242
    ],
    [
     486,
     1230
    ],
    [
     498.0,
     1230
    ],
    [
     498.0,
     1209.0
    ]
   ]
  },
  {
   "a": "l_matter",
   "b": "l_gresp",
   "verb": "shapes",
   "why": "Photoelectric, Compton and pair-production events give the spectrum its features.",
   "path": [
    [
     208.0,
     1209.0
    ],
    [
     208.0,
     1230
    ],
    [
     222,
     1230
    ],
    [
     222,
     1248
    ],
    [
     966,
     1248
    ],
    [
     966,
     1230
    ],
    [
     976.0,
     1230
    ],
    [
     976.0,
     1209.0
    ]
   ]
  },
  {
   "a": "l_semi",
   "b": "l_gresp",
   "verb": "sharpens the peaks of",
   "why": "Many charge carriers per MeV give narrow full-energy peaks.",
   "path": [
    [
     925.0,
     1188
    ],
    [
     976.0,
     1188
    ]
   ]
  },
  {
   "a": "l_scint",
   "b": "l_yield",
   "verb": "counts the γ rays in",
   "why": "Efficient scintillators count capture γ rays.",
   "path": [
    [
     686.0,
     1169.0
    ],
    [
     686.0,
     1146
    ],
    [
     737.0,
     1146
    ],
    [
     737.0,
     1124.0
    ]
   ]
  },
  {
   "a": "l_gresp",
   "b": "l_eff",
   "verb": "decides the full-energy-peak counts used for",
   "why": "Only full-energy events identify the γ-ray line.",
   "path": [
    [
     1164.0,
     1188
    ],
    [
     1215.0,
     1188
    ]
   ]
  },
  {
   "a": "l_eff",
   "b": "l_yield",
   "verb": "corrects counts to true yields in",
   "why": "True number = counts / (solid-angle fraction × intrinsic efficiency).",
   "path": [
    [
     1215.0,
     1209.0
    ],
    [
     1215.0,
     1230
    ],
    [
     1206,
     1230
    ],
    [
     1206,
     1242
    ],
    [
     948,
     1242
    ],
    [
     948,
     1146
    ],
    [
     925.0,
     1146
    ],
    [
     925.0,
     1124.0
    ]
   ]
  },
  {
   "a": "l_gas",
   "b": "l_ndet",
   "verb": "includes the ³He and BF₃ counters used as",
   "why": "Gas counters with ³He or ¹⁰B detect slow neutrons.",
   "path": [
    [
     447.0,
     1209.0
    ],
    [
     447.0,
     1230
    ],
    [
     462,
     1230
    ],
    [
     462,
     1254
    ],
    [
     1440,
     1254
    ],
    [
     1440,
     1230
    ],
    [
     1454.0,
     1230
    ],
    [
     1454.0,
     1209.0
    ]
   ]
  },
  {
   "a": "l_ndet",
   "b": "l_nbeam",
   "verb": "detects the neutrons in",
   "why": "Time-of-flight and neutron-source experiments need neutron detectors.",
   "path": [
    [
     1642.0,
     1188
    ],
    [
     1693.0,
     1188
    ]
   ]
  },
  {
   "a": "l_nbeam",
   "b": "h_macs",
   "verb": "measures, by time of flight,",
   "why": "Capture cross-sections from keV to hundreds of keV are measured with pulsed neutron beams.",
   "path": [
    [
     1693.0,
     1169.0
    ],
    [
     1693.0,
     1146
    ],
    [
     1668,
     1146
    ],
    [
     1668,
     606
    ],
    [
     1724.0,
     606
    ],
    [
     1724.0,
     585.3
    ]
   ]
  },
  {
   "a": "f_cnonu",
   "b": "b_cno",
   "verb": "confirms in the Sun",
   "why": "Detected CNO neutrinos show that the CNO cycle runs in the Sun.",
   "path": [
    [
     1060.0,
     106.0
    ],
    [
     1060.0,
     126
    ],
    [
     1050,
     126
    ],
    [
     1050,
     222
    ],
    [
     1134,
     222
    ],
    [
     1134,
     552
    ],
    [
     1156.0,
     552
    ],
    [
     1156.0,
     574.0
    ]
   ]
  },
  {
   "a": "f_cnonu",
   "b": "o_metal",
   "verb": "can measure the solar",
   "why": "The CNO-neutrino flux depends on the Sun's C, N and O content.",
   "path": [
    [
     1060.0,
     106.0
    ],
    [
     1060.0,
     126
    ],
    [
     1050,
     126
    ],
    [
     1050,
     222
    ],
    [
     624,
     222
    ],
    [
     624.0,
     190.0
    ]
   ]
  },
  {
   "a": "o_nu",
   "b": "f_cnonu",
   "verb": "now include",
   "why": "Borexino added CNO neutrinos to the measured pp-chain neutrinos.",
   "path": [
    [
     1040.0,
     84
    ],
    [
     1060.0,
     84
    ]
   ]
  },
  {
   "a": "f_cosi",
   "b": "o_al26",
   "verb": "will map more sensitively",
   "why": "COSI is designed to image the 1809 keV line with high spectral resolution.",
   "path": [
    [
     1268.0,
     150.0
    ],
    [
     1268.0,
     126
    ],
    [
     1248.0,
     126
    ],
    [
     1248.0,
     150.0
    ]
   ]
  },
  {
   "a": "l_semi",
   "b": "f_cosi",
   "verb": "are the germanium detectors of",
   "why": "COSI uses cooled germanium detectors.",
   "path": [
    [
     925.0,
     1169.0
    ],
    [
     925.0,
     1146
    ],
    [
     954,
     1146
    ],
    [
     954,
     828
    ],
    [
     1116,
     828
    ],
    [
     1116,
     240
    ],
    [
     1254,
     240
    ],
    [
     1254,
     210
    ],
    [
     1268.0,
     210
    ],
    [
     1268.0,
     190.0
    ]
   ]
  },
  {
   "a": "f_li",
   "b": "e_bbn",
   "verb": "is an open problem of",
   "why": "The predicted primordial ⁷Li is about three times the observed value.",
   "path": [
    [
     2028,
     140.0
    ],
    [
     2028,
     116.0
    ]
   ]
  },
  {
   "a": "f_reaclib",
   "b": "t_network",
   "verb": "supplies the rates of",
   "why": "Network codes read rates from libraries.",
   "path": [
    [
     776.0,
     832.0
    ],
    [
     776.0,
     810
    ],
    [
     796.0,
     810
    ],
    [
     796.0,
     786.0
    ]
   ]
  },
  {
   "a": "t_rate",
   "b": "f_reaclib",
   "verb": "are collected in",
   "why": "Rates are fitted to a standard form and archived.",
   "path": [
    [
     984.0,
     442.0
    ],
    [
     996,
     442.0
    ],
    [
     996,
     450
    ],
    [
     1044,
     450
    ],
    [
     1044,
     822
    ],
    [
     786,
     822
    ],
    [
     786,
     832.0
    ],
    [
     776.0,
     832.0
    ]
   ]
  },
  {
   "a": "f_c12",
   "b": "b_c12ag",
   "verb": "is the open frontier of",
   "why": "The rate is still uncertain at helium-burning energies.",
   "path": [
    [
     1248,
     822.0
    ],
    [
     1248,
     796.0
    ]
   ]
  },
  {
   "a": "f_kilonova",
   "b": "h_r",
   "verb": "is the first observed site of",
   "why": "The kilonova of GW170817 was powered by r-process decays.",
   "path": [
    [
     2028,
     535.3
    ],
    [
     2028,
     452.0
    ]
   ]
  },
  {
   "a": "o_sn",
   "b": "f_kilonova",
   "verb": "is like, powered by radioactive decay,",
   "why": "Both light curves are powered by freshly made radioactive nuclei.",
   "path": [
    [
     1456.0,
     106.0
    ],
    [
     1456.0,
     120
    ],
    [
     1686,
     120
    ],
    [
     1686,
     510
    ],
    [
     1920,
     510
    ],
    [
     1920,
     522
    ],
    [
     1932.0,
     522
    ],
    [
     1932.0,
     545.3
    ]
   ]
  },
  {
   "a": "f_iproc",
   "b": "h_s",
   "verb": "lies between",
   "why": "Neutron densities between the s- and r-process.",
   "path": [
    [
     1818,
     822.0
    ],
    [
     1818,
     738.7
    ]
   ]
  },
  {
   "a": "f_iproc",
   "b": "h_r",
   "verb": "lies between",
   "why": "Neutron densities between the s- and r-process.",
   "path": [
    [
     1912.0,
     832.0
    ],
    [
     1912.0,
     810
    ],
    [
     1926,
     810
    ],
    [
     1926,
     762
    ],
    [
     2142,
     762
    ],
    [
     2142,
     462
    ],
    [
     2120.0,
     462
    ],
    [
     2120.0,
     442.0
    ]
   ]
  },
  {
   "a": "f_pproc",
   "b": "h_p",
   "verb": "is the open question of",
   "why": "The γ process explains most p-nuclei but not all.",
   "path": [
    [
     2028,
     822.0
    ],
    [
     2028,
     738.7
    ]
   ]
  },
  {
   "a": "t_photo",
   "b": "f_pproc",
   "verb": "is the mechanism proposed in",
   "why": "The γ process removes neutrons and protons by photodisintegration.",
   "path": [
    [
     568.0,
     872.0
    ],
    [
     568.0,
     894
    ],
    [
     576,
     894
    ],
    [
     576,
     942
    ],
    [
     1932,
     942
    ],
    [
     1932.0,
     872.0
    ]
   ]
  },
  {
   "a": "f_underground",
   "b": "l_direct",
   "verb": "pushes towards the Gamow window",
   "why": "Cosmic-ray background drops by orders of magnitude under rock.",
   "path": [
    [
     1932.0,
     1084.0
    ],
    [
     1932.0,
     1062
    ],
    [
     1920,
     1062
    ],
    [
     1920,
     1050
    ],
    [
     1416,
     1050
    ],
    [
     1416,
     1062
    ],
    [
     1403.0,
     1062
    ],
    [
     1403.0,
     1084.0
    ]
   ]
  },
  {
   "a": "f_underground",
   "b": "b_cno",
   "verb": "measures key rates of",
   "why": "¹⁴N(p,γ)¹⁵O, the slowest CNO step, is a flagship underground measurement.",
   "path": [
    [
     1932.0,
     1084.0
    ],
    [
     1932.0,
     1062
    ],
    [
     1920,
     1062
    ],
    [
     1920,
     918
    ],
    [
     1128,
     918
    ],
    [
     1128,
     630
    ],
    [
     1156.0,
     630
    ],
    [
     1156.0,
     614.0
    ]
   ]
  },
  {
   "a": "f_underground",
   "b": "b_c12ag",
   "verb": "attempts near the Gamow window",
   "why": "JUNA has measured ¹²C(α,γ)¹⁶O at low energies.",
   "path": [
    [
     1932.0,
     1084.0
    ],
    [
     1932.0,
     1062
    ],
    [
     1926,
     1062
    ],
    [
     1926,
     906
    ],
    [
     1374,
     906
    ],
    [
     1374,
     810
    ],
    [
     1344.0,
     810
    ],
    [
     1344.0,
     786.0
    ]
   ]
  },
  {
   "a": "f_ntof",
   "b": "h_macs",
   "verb": "measures",
   "why": "Time-of-flight capture measurements for s-process nuclei.",
   "path": [
    [
     2120.0,
     1169.0
    ],
    [
     2120.0,
     1146
    ],
    [
     2148,
     1146
    ],
    [
     2148,
     618
    ],
    [
     1926,
     618
    ],
    [
     1926,
     606
    ],
    [
     1912.0,
     606
    ],
    [
     1912.0,
     585.3
    ]
   ]
  },
  {
   "a": "l_nbeam",
   "b": "f_ntof",
   "verb": "is done at large scale at",
   "why": "n_TOF uses a long flight path for high energy resolution.",
   "path": [
    [
     1881.0,
     1188
    ],
    [
     1932.0,
     1188
    ]
   ]
  },
  {
   "a": "f_rib",
   "b": "h_r",
   "verb": "measures the nuclei of",
   "why": "Masses and half-lives of neutron-rich nuclei on the r-process path.",
   "path": [
    [
     1642.0,
     1254.0
    ],
    [
     1642.0,
     1230
    ],
    [
     1668,
     1230
    ],
    [
     1668,
     1044
    ],
    [
     1674,
     1044
    ],
    [
     1674,
     474
    ],
    [
     1920,
     474
    ],
    [
     1920,
     462
    ],
    [
     1932.0,
     462
    ],
    [
     1932.0,
     442.0
    ]
   ]
  },
  {
   "a": "f_rib",
   "b": "l_indirect",
   "verb": "extends",
   "why": "Radioactive beams on stable targets replace impossible radioactive targets.",
   "path": [
    [
     1454.0,
     1254.0
    ],
    [
     1454.0,
     1230
    ],
    [
     1440,
     1230
    ],
    [
     1440,
     1146
    ],
    [
     1454.0,
     1146
    ],
    [
     1454.0,
     1124.0
    ]
   ]
  },
  {
   "a": "f_frena",
   "b": "l_acc",
   "verb": "is an example in India of",
   "why": "A 3 MV Tandetron built for nuclear astrophysics.",
   "path": [
    [
     20.0,
     1254.0
    ],
    [
     20.0,
     1230
    ],
    [
     6,
     1230
    ],
    [
     6,
     1146
    ],
    [
     20.0,
     1146
    ],
    [
     20.0,
     1124.0
    ]
   ]
  },
  {
   "a": "f_frena",
   "b": "l_beam",
   "verb": "starts, like every facility, with",
   "why": "Its first experiment was an energy calibration with a proton beam.",
   "path": [
    [
     208.0,
     1254.0
    ],
    [
     208.0,
     1230
    ],
    [
     234,
     1230
    ],
    [
     234,
     1146
    ],
    [
     259.0,
     1146
    ],
    [
     259.0,
     1124.0
    ]
   ]
  }
 ],
 "stories": [
  {
   "id": "loop",
   "title": "From a laboratory measurement to an abundance",
   "question": "How does a number measured at an accelerator end up explaining the abundance curve?",
   "steps": [
    {
     "node": "l_acc",
     "text": "An accelerator produces a beam of protons or α particles at a chosen energy."
    },
    {
     "node": "l_beam",
     "text": "The beam energy must be known precisely: the cross-section changes so steeply at low energy that a small energy error gives a large error in σ."
    },
    {
     "node": "l_yield",
     "text": "The beam hits a target; detectors count the reaction products. Yield divided by beam particles, target nuclei and efficiency gives σ at that energy."
    },
    {
     "node": "t_sfactor",
     "text": "Lab energies are still above the stellar ones. Dividing out the tunnelling factor gives the smooth S-factor, which can be extrapolated downwards."
    },
    {
     "node": "t_gamow",
     "text": "In the star only the Gamow window matters: the S-factor there decides the rate."
    },
    {
     "node": "t_rate",
     "text": "Averaging σv over the Maxwell–Boltzmann distribution gives ⟨σv⟩, the reaction rate."
    },
    {
     "node": "t_network",
     "text": "The rates enter a network of production and destruction equations for every nucleus."
    },
    {
     "node": "o_abund",
     "text": "The network predicts the composition stars leave behind, which is compared with the observed abundance curve. Disagreement points to a rate that must be measured better."
    }
   ]
  },
  {
   "id": "sun",
   "title": "Why does the Sun shine for 10 billion years?",
   "question": "Classically the Sun is far too cold for fusion. So how does it shine, and why so steadily?",
   "steps": [
    {
     "node": "t_barrier",
     "text": "Two protons repel: the Coulomb barrier is hundreds of times higher than the typical thermal energy in the Sun's core."
    },
    {
     "node": "t_tunnel",
     "text": "Quantum tunnelling lets a few protons through, with a probability that rises steeply with energy."
    },
    {
     "node": "t_gamow",
     "text": "Tunnelling and the Maxwell–Boltzmann tail together single out a narrow energy window, the Gamow peak, near 6 keV for p + p at 15 million K."
    },
    {
     "node": "b_ppreac",
     "text": "Even inside the window, p + p must turn a proton into a neutron by the weak interaction. This makes it so slow that the Sun burns its hydrogen over about 10 billion years."
    },
    {
     "node": "b_ppchains",
     "text": "The deuterium formed burns at once, and the pp chains finish the job: four protons become one helium nucleus, releasing 26.73 MeV."
    },
    {
     "node": "o_nu",
     "text": "The chains emit neutrinos that escape the Sun directly. Detecting them on Earth confirms that the reactions are running now."
    }
   ]
  },
  {
   "id": "carbon",
   "title": "Where does carbon come from?",
   "question": "There is no stable nucleus with mass 5 or 8. So how do stars make carbon, and why is there about as much carbon as oxygen?",
   "steps": [
    {
     "node": "b_ppchains",
     "text": "Hydrogen burning leaves a core of helium."
    },
    {
     "node": "b_he",
     "text": "When the hydrogen is gone, the core contracts and heats to about 100 million K, and helium ignites: the star becomes a red giant."
    },
    {
     "node": "b_hoyle",
     "text": "Because of the mass gaps, carbon is made in two steps: α + α ⇌ ⁸Be, then ⁸Be + α → ¹²C. The second step is fast only thanks to a resonance, the Hoyle state of ¹²C."
    },
    {
     "node": "b_c12ag",
     "text": "Some carbon captures another α particle and becomes oxygen. The balance between the two reactions sets the C/O ratio."
    },
    {
     "node": "o_abund",
     "text": "The result, C/O ≈ 0.6, is what we see. The ¹²C(α,γ)¹⁶O rate is still too small to measure at stellar energies: an open problem."
    }
   ]
  },
  {
   "id": "heavy",
   "title": "Where do elements heavier than iron come from?",
   "question": "Fusion stops at iron. So where do gold, lead and uranium come from, and how do we measure the reactions involved?",
   "steps": [
    {
     "node": "b_adv",
     "text": "Burning stages end with silicon burning, which builds the iron peak."
    },
    {
     "node": "h_beyond",
     "text": "Beyond iron, fusion costs energy and the barriers are huge, yet heavy elements are far more common than charged-particle reactions could explain. Neutrons, which feel no barrier, are the answer."
    },
    {
     "node": "h_s",
     "text": "In the s-process, nuclei capture neutrons one at a time and β-decay in between, building up along the valley of stability in AGB stars (the r-process does the rest in explosions)."
    },
    {
     "node": "h_macs",
     "text": "How much of each nuclide the s-process leaves depends on its neutron-capture cross-section at about 30 keV."
    },
    {
     "node": "l_nbeam",
     "text": "Those cross-sections are measured with pulsed neutron beams, whose energy is found by time of flight."
    }
   ]
  },
  {
   "id": "al26",
   "title": "What does the 1809 keV sky tell us?",
   "question": "Why does the whole Milky Way glow in one γ-ray line, and what does it prove?",
   "steps": [
    {
     "node": "b_cno",
     "text": "Hydrogen burning in massive stars runs through the CNO cycles."
    },
    {
     "node": "b_hotcno",
     "text": "At higher temperatures the MgAl cycle joins in, and ²⁵Mg(p,γ)²⁶Al makes radioactive ²⁶Al."
    },
    {
     "node": "o_al26",
     "text": "²⁶Al is blown out by winds and supernovae and decays with a half-life of 7.17 × 10⁵ years; its daughter ²⁶Mg emits a 1809 keV γ ray seen by space telescopes all along the Galaxy."
    },
    {
     "node": "q_goals",
     "text": "Because ²⁶Al lives less than a million years, the γ rays prove that element-making is still going on in the Galaxy today."
    }
   ]
  }
 ],
 "lessons": {
  "1/why": "What nuclear astrophysics is about",
  "1/history": "How the field began",
  "1/observe": "Observing the universe",
  "1/sun": "The Sun and the stars in numbers",
  "1/metal": "Metallicity and stellar populations",
  "1/binary": "Binary stars, unusual stars and interstellar space",
  "1/galaxy": "The Milky Way, the universe and four signposts",
  "1/nebulae": "Nebulae: where stars are born",
  "1/abund": "The solar-system abundance curve",
  "1/libeb": "Lithium, beryllium, boron and spallation",
  "1/cycle": "Cycling of matter and the origins of the elements",
  "1/tc": "Technetium: nucleosynthesis is still happening",
  "1/al26": "Aluminium-26 and the 1809 keV sky",
  "2/neutrinos": "Neutrinos as evidence",
  "2/supernova": "Supernova light curves",
  "2/mass-gaps": "Mass gaps and triple-alpha",
  "2/hr": "The H-R diagram",
  "2/mass-luminosity": "Mass–luminosity relation",
  "2/hubble": "Hubble's law and the CMB",
  "2/thermonuclear": "Thermonuclear reactions",
  "2/q-value": "Q-value of a reaction",
  "2/cross-section": "Reaction cross-section",
  "2/reaction-rate": "Reaction rate",
  "3/rate-practice": "The reaction rate in practice",
  "3/neutron": "Neutron-induced reactions",
  "3/photon": "Photon-induced reactions",
  "3/mass-fraction": "Mass fraction and Maxwell–Boltzmann",
  "3/inverse-xs": "Inverse reactions: cross-sections",
  "3/inverse-rate": "Inverse reactions: rate ratio",
  "3/photodis": "Photodisintegration",
  "3/energy": "Energy production in stars",
  "3/lifetime": "Mean lifetime of a nucleus",
  "3/abundance": "Abundance evolution",
  "4/types": "Non-resonant and resonant reactions",
  "4/barrier": "The Coulomb barrier puzzle",
  "4/tunnel": "Tunnelling and the Gamow factor",
  "4/sfactor": "The astrophysical S-factor",
  "4/gamow": "The Gamow peak",
  "4/peakprops": "Centroid, width and height of the peak",
  "4/burning": "Coulomb barrier and burning stages",
  "4/tdep": "Temperature dependence of the rate",
  "4/screening": "Electron screening",
  "4/bw": "Resonant reactions and Breit–Wigner",
  "4/resrate": "Narrow resonances and their rate",
  "4/saha": "Long-lived states and the Saha equation",
  "5/neutrons": "Neutron-induced reactions and the 1/v law",
  "5/partialwaves": "Higher partial waves and the energy window",
  "5/stages": "Nuclear burning stages",
  "5/pp": "Hydrogen burning and the p + p reaction",
  "5/sunage": "The p + p rate and the age of the Sun",
  "5/deuterium": "Deuterium burning",
  "5/he3": "³He burning and the pp-I chain",
  "5/tdep": "Temperature: pp chain versus CNO",
  "5/chains": "The three pp chains",
  "5/cn": "The CN cycle",
  "5/cno": "CNO bi-cycle and further cycles",
  "5/hot": "Hot CNO, NeNa and MgAl cycles",
  "5/gamma": "Shell model and gamma decay",
  "6/helium": "Helium burning and red giants",
  "6/be8": "The mass gaps and ⁸Be",
  "6/hoyle": "The Hoyle state and the triple-alpha rate",
  "6/measure": "Measuring the triple-alpha process",
  "6/survival": "Survival of ¹²C: ¹²C(α,γ)¹⁶O",
  "6/blocking": "Blocking of helium burning and other reactions",
  "6/carbon": "Advanced burning and carbon burning",
  "6/neon": "Neon burning",
  "6/oxysil": "Oxygen and silicon burning",
  "6/beyond": "Beyond iron: the case for neutrons",
  "6/macs": "Neutron capture cross-sections at 30 keV",
  "6/sr": "The s- and r-processes",
  "6/chart": "Reading the chart: s-only, r-only and p-nuclei",
  "7/experiments": "Direct and indirect measurements",
  "7/beams": "Charged-particle beams and energy calibration",
  "7/accelerators": "Accelerators",
  "7/neutrons": "Neutron beams",
  "7/accuracy": "How accurate must the beam energy be?",
  "7/targets": "Targets and backing materials",
  "7/yield": "Counting γ rays: the thin-target yield",
  "7/contaminants": "Target preparation and contaminants",
  "7/sources": "Radioactive sources for testing detectors",
  "7/matter": "Charged particles in matter",
  "7/gasdet": "Radiation detectors and gas-filled counters",
  "7/efficiency": "Detection efficiency and solid angle",
  "7/ionchamber": "Ionization chambers",
  "7/scintillators": "Scintillation detectors",
  "8/inorganic": "Inorganic scintillators and photomultipliers",
  "8/halides": "NaI(Tl), lanthanum halides and the choice of crystal",
  "8/gammaint": "How γ rays interact in a detector",
  "8/response": "The response of a γ-ray detector",
  "8/neutrondet": "Detecting neutrons",
  "8/resolution": "Energy resolution and the Fano factor",
  "8/semicond": "Semiconductor detectors and the choice of detector",
  "8/activation": "The activation method",
  "8/kinlab": "Reaction kinematics in the laboratory",
  "8/capture": "Radiative capture: the γ-ray energy",
  "8/labcm": "Laboratory and centre-of-mass frames",
  "8/tof": "The time-of-flight method",
  "8/indirect": "Indirect methods and facilities"
 },
 "weeks": {
  "1": "Introduction to Nuclear Astrophysics",
  "2": "Stellar Properties and Reaction Fundamentals",
  "3": "Reaction Rates, Inverse Reactions and Abundance Evolution",
  "4": "Non-Resonant and Resonant Charged-Particle Reactions",
  "5": "Neutron Reactions and Hydrogen Burning",
  "6": "Helium Burning, Advanced Burning and Nucleosynthesis Beyond Iron",
  "7": "Experimental Nuclear Astrophysics: Beams, Targets and Detectors",
  "8": "Detectors, Measurement Techniques and Reaction Kinematics"
 }
};
