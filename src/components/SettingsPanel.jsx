// =============================================================================
// BeatStrike — Settings Panel
// =============================================================================
// Scroll speed and hit particles.  Changes save straight away; the upload
// screen shows them live in SpeedPreview.
// =============================================================================

import { useEffect, useRef } from 'react';
import { saveSettings } from '../engine/settings.js';
import './SettingsPanel.css';

const SPEED_OPTIONS = [0.75, 1, 1.25, 1.5];

/**
 * @param {{
 *   settings: { scrollSpeed: number, particles: boolean },
 *   onChange: (settings: { scrollSpeed: number, particles: boolean }) => void,
 *   onClose: () => void,
 * }} props
 */
export default function SettingsPanel({ settings, onChange, onClose }) {
  const panelRef = useRef(null);

  // Start keyboard users on the current speed
  useEffect(() => {
    panelRef.current.querySelector('input:checked')?.focus();
  }, []);

  const update = (change) => {
    const next = { ...settings, ...change };
    saveSettings(next);
    onChange(next);
  };

  return (
    <section
      className="settings"
      ref={panelRef}
      aria-labelledby="settings-title"
      onKeyDown={(e) => { if (e.key === 'Escape') onClose(); }}
    >
      <h2 id="settings-title">Settings</h2>

      <fieldset>
        <legend>Scroll speed</legend>
        <div className="speed-options">
          {SPEED_OPTIONS.map((speed) => (
            <label key={speed}>
              <input
                type="radio"
                name="scroll-speed"
                checked={settings.scrollSpeed === speed}
                onChange={() => update({ scrollSpeed: speed })}
              />
              <span>{speed}x</span>
            </label>
          ))}
        </div>
      </fieldset>

      <label className="particles-option">
        <input
          type="checkbox"
          checked={settings.particles}
          onChange={() => update({ particles: !settings.particles })}
        />
        Hit particles
      </label>

      <button type="button" className="poster-button poster-button--main" onClick={onClose}>Done</button>
    </section>
  );
}
