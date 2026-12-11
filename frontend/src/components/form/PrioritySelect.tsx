import type { Priority } from '../../api/types';
import { PRIORITY_LABEL } from '../../lib/status';

const PRIORITIES: Priority[] = ['critical', 'urgent', 'normal'];

interface Props {
  value: Priority;
  onChange: (p: Priority) => void;
}

export function PrioritySelect({ value, onChange }: Props) {
  return (
    <fieldset className="field">
      <legend className="field__label">Priority</legend>
      <div className="segmented" role="radiogroup">
        {PRIORITIES.map((p) => (
          <label key={p} className={`segmented__opt segmented__opt--${p}${value === p ? ' is-on' : ''}`}>
            <input type="radio" name="priority" value={p} checked={value === p} onChange={() => onChange(p)} />
            {PRIORITY_LABEL[p]}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
