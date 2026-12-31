import { LANES } from '../constants.js';
import { LANE_SHAPES } from '../engine/shapes.js';

/**
 * One lane's shape as an SVG, in the lane's colour.
 * With `showKey` it also carries the key to press: D, F, J or K.
 */
export default function LaneShape({ lane, showKey = false, className }) {
  const { radius, points } = LANE_SHAPES[lane];
  return (
    <svg className={className} viewBox="-60 -60 120 120" aria-hidden="true" style={{ color: LANES[lane].color }}>
      {radius ? <circle r={radius} /> : <polygon points={points.join(' ')} />}
      {/* The triangle's middle sits lower than its centre point */}
      {showKey && <text y={lane === 1 ? 11 : 0} textAnchor="middle" dominantBaseline="central">{LANES[lane].label}</text>}
    </svg>
  );
}
