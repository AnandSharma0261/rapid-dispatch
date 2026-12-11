export function MapLegend() {
  return (
    <ul className="legend">
      <li>
        <span className="pin-amb pin-amb--available">ALS</span> free
      </li>
      <li>
        <span className="pin-amb pin-amb--busy">BLS</span> busy
      </li>
      <li>
        <span className="dot dot--critical" /> critical
      </li>
      <li>
        <span className="dot dot--urgent" /> urgent
      </li>
      <li>
        <span className="dot dot--normal" /> normal
      </li>
      <li className="legend__hint">Click map to set pickup</li>
    </ul>
  );
}
