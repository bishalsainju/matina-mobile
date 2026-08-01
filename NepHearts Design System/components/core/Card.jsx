import React from 'react';
export function Card({children,padding='var(--space-6)',style}){
  return React.createElement('div',{style:{background:'var(--surface-card)',borderRadius:'var(--radius-lg)',border:'1px solid var(--border-subtle)',boxShadow:'var(--shadow-sm)',padding,...style}},children);
}
