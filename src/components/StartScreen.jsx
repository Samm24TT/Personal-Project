// =============================================================================
// Anybeat — Start / Upload Screen
// =============================================================================
// A gig poster waiting for a song.  The player drops or picks a file, the app
// analyzes it, and the parent moves on to the Game view.
// =============================================================================

import { useState, useRef, useCallback, useEffect } from 'react';
import { analyzeAudio } from '../engine/audioAnalyzer.js';
import { generateBeatmap, resetNoteIds } from '../engine/beatmap.js';
import { getSongId } from '../engine/bests.js';
import FitTitle from './FitTitle.jsx';
import LaneShape from './LaneShape.jsx';
import SettingsPanel from './SettingsPanel.jsx';
import SpeedPreview from './SpeedPreview.jsx';
import './StartScreen.css';

const isAudioFile = (file) =>
  file.type.startsWith('audio/') || /\.(mp3|wav|ogg|flac|aac|m4a)$/i.test(file.name);

const hasFiles = (e) => e.dataTransfer?.types.includes('Files');

/** Try to start the sound; false if the browser is waiting for a click. */
async function soundAllowed(audioCtx) {
  if (audioCtx.state !== 'running') {
    // resume() never settles while the browser blocks it, so don't wait for long
    await Promise.race([audioCtx.resume(), new Promise((done) => setTimeout(done, 300))]);
  }
  return audioCtx.state === 'running';
}

/**
 * @param {{
 *   ensureAudioCtx: () => AudioContext,
 *   onReady: (beatmap: Array, audioBuffer: AudioBuffer, fileName: string, songId: string | null) => void,
 *   settings: { scrollSpeed: number, particles: boolean },
 *   onSettingsChange: (settings: object) => void,
 * }} props
 */
export default function StartScreen({ ensureAudioCtx, onReady, settings, onSettingsChange }) {
  const [status, setStatus] = useState('idle');    // idle | loading | ready | error
  const [errorMsg, setErrorMsg] = useState('');
  const [fileName, setFileName] = useState('');
  const [song, setSong] = useState(null);          // analyzed, waiting for a click ('ready')
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef(null);
  const settingsBtnRef = useRef(null);
  const busyRef = useRef(false);

  // --- Process the chosen file ---------------------------------------------
  const processFile = useCallback(async (file) => {
    if (!file || busyRef.current) return;

    const fail = (message) => {
      setErrorMsg(message);
      setStatus('error');
    };

    setSettingsOpen(false);
    setFileName(file.name);
    if (!isAudioFile(file)) {
      fail(`“${file.name}” isn’t a song. Choose an audio file, such as an MP3 or WAV.`);
      return;
    }

    busyRef.current = true;
    setStatus('loading');
    try {
      const arrayBuffer = await file.arrayBuffer();
      const audioCtx = ensureAudioCtx();

      // Analyze (decode + onset detection)
      const { onsets, audioBuffer } = await analyzeAudio(arrayBuffer, audioCtx);

      // The tempo fallback fills any song longer than about half a second
      if (onsets.length === 0) {
        fail(`“${file.name}” is too short to play. Choose a longer song.`);
        return;
      }

      resetNoteIds();
      const beatmap = generateBeatmap(onsets);
      const songId = await getSongId(arrayBuffer);

      if (await soundAllowed(audioCtx)) {
        onReady(beatmap, audioBuffer, file.name, songId);
      } else {
        setSong({ beatmap, audioBuffer, songId });
        setStatus('ready');
      }
    } catch (err) {
      console.error('Audio analysis failed:', err);
      fail(`“${file.name}” can’t be read. It may be damaged or copy-protected. Try another file.`);
    } finally {
      busyRef.current = false;
    }
  }, [ensureAudioCtx, onReady]);

  const handlePlay = () => {
    ensureAudioCtx(); // this click is what lets the sound start
    onReady(song.beatmap, song.audioBuffer, fileName, song.songId);
  };

  // --- Drop a file anywhere on the page --------------------------------------
  useEffect(() => {
    const onDragOver = (e) => {
      if (!hasFiles(e)) return;
      e.preventDefault(); // without this the browser opens the file instead
      setDragging(true);
    };
    const onDragLeave = (e) => {
      if (!e.relatedTarget) setDragging(false); // left the window
    };
    const onDrop = (e) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      setDragging(false);
      processFile(e.dataTransfer.files[0]);
    };
    window.addEventListener('dragover', onDragOver);
    window.addEventListener('dragleave', onDragLeave);
    window.addEventListener('drop', onDrop);
    return () => {
      window.removeEventListener('dragover', onDragOver);
      window.removeEventListener('dragleave', onDragLeave);
      window.removeEventListener('drop', onDrop);
    };
  }, [processFile]);

  const onFileChange = (e) => {
    const file = e.target.files[0];
    e.target.value = ''; // so choosing the same file again still counts
    processFile(file);
  };

  const chooseSong = () => inputRef.current.click();

  const closeSettings = useCallback(() => {
    setSettingsOpen(false);
    // The Settings button returns on the next render
    requestAnimationFrame(() => settingsBtnRef.current?.focus());
  }, []);

  // --- Render ---------------------------------------------------------------
  const hasTitle = status === 'loading' || status === 'ready';

  return (
    <main className="start-screen" data-status={status} data-dragging={dragging || undefined}>
      <input ref={inputRef} type="file" accept="audio/*,.mp3,.wav,.ogg,.flac" hidden onChange={onFileChange} />

      <div className="start-words">
        {hasTitle
          ? <FitTitle fileName={fileName} />
          : <h1 className="brand" aria-label="Anybeat"><span>Any</span><span>beat</span></h1>}

        {settingsOpen ? (
          <SettingsPanel settings={settings} onChange={onSettingsChange} onClose={closeSettings} />
        ) : (
          <div className="start-actions">
            {status === 'idle' && (
              <p>{dragging
                ? 'Let go to play this song.'
                : 'Drop an MP3 anywhere on this page. We find the beats, then you play them.'}
              </p>
            )}
            {status === 'loading' && <p role="status">Finding the beats…</p>}
            {status === 'ready' && <p role="status">Your song is ready.</p>}
            {status === 'error' && <p role="alert" className="start-error">{errorMsg}</p>}

            {status !== 'loading' && (
              <div className="start-buttons">
                {status === 'ready' ? (
                  <button type="button" className="poster-button poster-button--main" onClick={handlePlay} autoFocus>Play</button>
                ) : (
                  <button type="button" className="poster-button poster-button--main" onClick={chooseSong}>
                    {status === 'error' ? 'Choose another song' : 'Choose a song'}
                  </button>
                )}
                <button type="button" className="poster-button" ref={settingsBtnRef} onClick={() => setSettingsOpen(true)}>Settings</button>
              </div>
            )}
            {status === 'idle' && <p className="start-note">Your song stays on this computer.</p>}
          </div>
        )}
      </div>

      <div className="start-art">
        {settingsOpen
          ? <SpeedPreview settings={settings} />
          : [0, 1, 2, 3].map((lane) => <LaneShape key={lane} lane={lane} showKey className={`art-shape art-shape--${lane}`} />)}
      </div>
    </main>
  );
}
