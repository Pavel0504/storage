import { Grid, List } from 'lucide-react';
import { ViewMode } from '../../types';

interface ViewModeToggleProps {
  value: ViewMode;
  onChange: (mode: ViewMode) => void;
}

export default function ViewModeToggle({ value, onChange }: ViewModeToggleProps) {
  return (
    <div className="flex gap-1 bg-bg-secondary rounded-md p-1 border border-border-primary">
      <button
        onClick={() => onChange(ViewMode.Grid)}
        className={`p-2 rounded transition-all ${
          value === ViewMode.Grid
            ? 'bg-accent-primary text-text-inverse shadow-sm'
            : 'text-text-primary hover:bg-bg-hover'
        }`}
        title="Сетка"
      >
        <Grid size={18} />
      </button>
      <button
        onClick={() => onChange(ViewMode.List)}
        className={`p-2 rounded transition-all ${
          value === ViewMode.List
            ? 'bg-accent-primary text-text-inverse shadow-sm'
            : 'text-text-primary hover:bg-bg-hover'
        }`}
        title="Список"
      >
        <List size={18} />
      </button>
    </div>
  );
}
