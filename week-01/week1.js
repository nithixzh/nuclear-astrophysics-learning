const featureText = {
  light: "H and He dominate the low-mass end of the original plot. The lecturer normalizes the number abundances to silicon (Si = 10⁶).",
  lithium: "The original plot shows a sharp abundance dip for Li, Be and B between the abundant light elements and the rise toward carbon.",
  iron: "The lecturer identifies a prominent abundance maximum around iron and explains it through iron-group nuclear stability.",
  even: "The second panel separates even-A and odd-A nuclides. The lecture notes that even-A nuclides are generally more abundant."
};
document.querySelectorAll("[data-feature]").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll("[data-feature]").forEach(item => item.setAttribute("aria-pressed", String(item === button)));
    document.getElementById("feature-text").textContent = featureText[button.dataset.feature];
  });
});
const decayText = {
  source: "The ²⁶Al ground state has a half-life of about 7 × 10⁵ years. The 228 keV isomer is a separate state with a half-life of about six seconds.",
  decay: "The ²⁶Al ground state undergoes β⁻ decay to the 1809 keV excited state of ²⁶Mg, as described in Lecture 5.",
  gamma: "The excited ²⁶Mg state de-excites to its ground state by emitting a 1809 keV gamma ray. The lecture shows its all-sky detection by COMPTEL."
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