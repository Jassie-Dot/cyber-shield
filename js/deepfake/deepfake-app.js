/**
 * CYBER SHIELD — Deepfake Detective & Awareness Lab Entrypoint
 */

document.addEventListener('DOMContentLoaded', () => {
  if (window.DeepfakeDetectiveSim) window.DeepfakeDetectiveSim.init();
  if (window.DeepfakeAwarenessLab) window.DeepfakeAwarenessLab.init();
  if (window.DeepfakeScamAnalyzer) window.DeepfakeScamAnalyzer.init();

  const labTabs = document.querySelectorAll('.df-lab-tab');
  const labPanels = document.querySelectorAll('.df-lab-panel');

  labTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const targetId = tab.getAttribute('data-lab-tab');
      labTabs.forEach((t) => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      labPanels.forEach((p) => p.classList.remove('active'));

      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
      document.getElementById(targetId)?.classList.add('active');
    });
  });
});
