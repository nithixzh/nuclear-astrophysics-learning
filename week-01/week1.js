const featureText = {
  light: "Hydrogen and helium are the most abundant elements in the abundance picture discussed in the lecture.",
  lithium: "The lecture highlights a pronounced dip in the abundances of lithium, beryllium and boron. Their origin is taken up in the nucleosynthesis discussion.",
  iron: "The abundance curve has a prominent iron-region feature. The lecture connects abundance patterns with nuclear properties and stellar processes.",
  even: "Nuclides with even mass number are generally more abundant than nuclides with odd mass number in the pattern shown in the lecture."
};
document.querySelectorAll("[data-feature]").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll("[data-feature]").forEach(item => item.setAttribute("aria-pressed", String(item === button)));
    document.getElementById("feature-text").textContent = featureText[button.dataset.feature];
  });
});
const decayText = {
  source: "Aluminium-26 is radioactive. Its presence connects nuclear processes inside astrophysical sites with signals that can be observed from Earth.",
  decay: "Aluminium-26 undergoes beta decay to magnesium-26. The lecture uses the excited state of magnesium-26 to explain the gamma-ray signature.",
  gamma: "The 1809 keV gamma-ray line associated with the decay is an observable signature. Its detection helps trace recent nucleosynthesis."
};
document.querySelectorAll("[data-decay]").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll("[data-decay]").forEach(item => item.setAttribute("aria-pressed", String(item === button)));
    document.getElementById("decay-text").textContent = decayText[button.dataset.decay];
  });
});
document.getElementById("check-quiz").addEventListener("click", () => {
  const answers = {q1:"b",q2:"a",q3:"b",q4:"b"};
  let score = 0;
  Object.entries(answers).forEach(([name, answer]) => {
    const selected = document.querySelector('input[name="' + name + '"]:checked');
    if (selected && selected.value === answer) score++;
  });
  document.getElementById("quiz-result").textContent = "You scored " + score + " / 4. " + (score === 4 ? "Excellent work!" : "Review the explanations above and try again.");
});