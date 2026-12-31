// =============================================================================
// BeatStrike — Song Title
// =============================================================================
// The huge sideways title beside the lanes, with the song's shape behind it.
// =============================================================================

import { cleanTitle, titleShape } from '../engine/title.js';
import FitTitle from './FitTitle.jsx';
import LaneShape from './LaneShape.jsx';

export default function SongTitle({ fileName }) {
  return (
    <div className="spine">
      <LaneShape className="spine-art" lane={titleShape(cleanTitle(fileName))} />
      <FitTitle fileName={fileName} />
    </div>
  );
}
