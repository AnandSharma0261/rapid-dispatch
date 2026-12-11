import type { ReactNode } from 'react';

interface Props {
  label: string;
  error?: string;
  hint?: ReactNode;
  children: ReactNode;
  as?: 'label' | 'div';
}

export function Field({ label, error, hint, children, as: Tag = 'label' }: Props) {
  return (
    <Tag className="field">
      <span className="field__label">{label}</span>
      {children}
      {hint && <span className="field__hint">{hint}</span>}
      {error && <span className="field__error">{error}</span>}
    </Tag>
  );
}
