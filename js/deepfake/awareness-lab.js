/**
 * CYBER SHIELD — Deepfake Awareness Lab (Modules A, B, C)
 */

window.DeepfakeAwarenessLab = (function () {
  const selectedVideoFlags = new Set();

  function init() {
    renderVideoModule();
    renderVoiceModule();
    renderImageModule();
  }

  function renderVideoModule() {
    const panel = document.getElementById('lab-video');
    if (!panel) return;

    const flags = window.DEEPFAKE_LAB_DATA.videoRedFlags;

    const listHtml = flags
      .map((item) => {
        const isSelected = selectedVideoFlags.has(item.id);
        let cls = 'df-flag-btn';
        if (isSelected) cls += item.isRedFlag ? ' selected-red' : ' selected-safe';
        return `
          <div>
            <button type="button" class="${cls}" data-flag-id="${item.id}">
              <span>${item.label}</span>
              <span class="tag ${isSelected ? (item.isRedFlag ? 'tag-danger' : 'tag-emerald') : ''}" style="margin-bottom:0;">
                ${isSelected ? (item.isRedFlag ? 'Red Flag' : 'Not Conclusive') : 'Inspect'}
              </span>
            </button>
            ${
              isSelected
                ? `<p style="font-size:13px; margin: 6px 4px 2px; color: var(--text-muted);">${item.explanation}</p>`
                : ''
            }
          </div>
        `;
      })
      .join('');

    panel.innerHTML = `
      <span class="tag tag-emerald">Module A · Video Awareness Challenge</span>
      <h3>Spot Behavioral Red Flags — Not Just Visual Glitches</h3>
      <p style="max-width: 740px;">
        In a fictional late-night video call from an unknown number, a person resembling your relative asks for an emergency hospital deposit and refuses a callback. Click each clue below to see whether it is a reliable behavioral red flag or an unreliable visual guess.
      </p>
      <div class="df-flag-list">
        ${listHtml}
      </div>
    `;

    panel.querySelectorAll('.df-flag-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-flag-id');
        if (selectedVideoFlags.has(id)) selectedVideoFlags.delete(id);
        else selectedVideoFlags.add(id);
        renderVideoModule();
      });
    });
  }

  function renderVoiceModule() {
    const panel = document.getElementById('lab-voice');
    if (!panel) return;

    const normalBars = [10, 18, 14, 22, 16, 12, 20, 14, 16, 11]
      .map((h) => `<span class="df-wave-bar" style="height:${h}px; background:#34D399;"></span>`)
      .join('');
    const scamBars = [14, 34, 22, 36, 28, 36, 18, 32, 34, 24]
      .map((h) => `<span class="df-wave-bar" style="height:${h}px; background:#F43F5E;"></span>`)
      .join('');

    panel.innerHTML = `
      <span class="tag tag-emerald">Module B · Voice Awareness Challenge</span>
      <h3>How AI Voice Cloning Exploits Emotional Panic</h3>
      <p style="max-width: 740px;">
        A few seconds of public audio from social media reels is enough to clone a voice. Compare a normal routine voice note with a fictional cloned-voice emergency trap:
      </p>

      <div class="df-compare-grid">
        <div class="df-compare-card safe">
          <span class="tag tag-emerald">Routine Voice Note (Fictional)</span>
          <div class="df-waveform" style="justify-content:flex-start;">${normalBars}</div>
          <p style="font-size: 14px; color: var(--text-main); margin-bottom: 10px;">
            "Hey, I’m picking up groceries on the way home. Call me on my usual number if you need anything."
          </p>
          <ul style="margin:0; padding-left: 18px; font-size: 13px; color: var(--text-muted);">
            <li>Arrives from a saved, familiar contact</li>
            <li>No secrecy or artificial countdown</li>
            <li>Open to normal two-way callback</li>
          </ul>
        </div>

        <div class="df-compare-card risk">
          <span class="tag tag-danger">Cloned-Voice Emergency (Fictional)</span>
          <div class="df-waveform" style="justify-content:flex-start;">${scamBars}</div>
          <p style="font-size: 14px; color: var(--text-main); margin-bottom: 10px;">
            "My phone is dead, I’m in trouble at a checkpost—transfer the fine right now and don’t tell Mom!"
          </p>
          <ul style="margin:0; padding-left: 18px; font-size: 13px; color: var(--text-muted);">
            <li>Uses an unknown number + high-stress audio</li>
            <li>Blocks callback ("phone is dead")</li>
            <li>Demands secrecy + immediate transfer</li>
          </ul>
        </div>
      </div>
    `;
  }

  function renderImageModule() {
    const panel = document.getElementById('lab-image');
    if (!panel) return;

    panel.innerHTML = `
      <span class="tag tag-emerald">Module C · Image Awareness Challenge</span>
      <h3>Context Verification Beats Naked-Eye Guessing</h3>
      <p style="max-width: 740px;">
        AI-edited or synthetic images often look photorealistic on a small phone screen. Instead of trying to spot "extra fingers" or lighting flaws alone, verify the source and context:
      </p>

      <div class="df-compare-grid">
        <div class="df-compare-card safe">
          <span class="tag tag-emerald">Authentic Reporting Context (Fictional)</span>
          <h4 style="margin-bottom: 8px;">Verified Origin &amp; Cross-Source Match</h4>
          <ul style="margin:0; padding-left: 18px; font-size: 13.5px; color: var(--text-muted);">
            <li>Published on an official, verifiable organization domain or newsroom</li>
            <li>Reverse image search matches earlier, consistent event coverage</li>
            <li>Metadata, location, and timestamps align with independent reports</li>
          </ul>
        </div>

        <div class="df-compare-card risk">
          <span class="tag tag-danger">Manipulated / Out-of-Context Share (Fictional)</span>
          <h4 style="margin-bottom: 8px;">Viral Screenshot Without Source</h4>
          <ul style="margin:0; padding-left: 18px; font-size: 13.5px; color: var(--text-muted);">
            <li>Forwarded repeatedly with dramatic captions ("Share before deleted!")</li>
            <li>No credible original publisher or date can be traced</li>
            <li>Reverse search reveals an unrelated older photo or AI-generated composite</li>
          </ul>
        </div>
      </div>
    `;
  }

  return { init };
})();
