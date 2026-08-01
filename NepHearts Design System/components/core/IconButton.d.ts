/**
 * Circular icon-only button for chrome actions (back, close, like, pass).
 * @startingPoint section="Components" subtitle="Circular icon action button" viewport="500x120"
 */
export interface IconButtonProps {
  icon: React.ReactNode;
  variant?: 'ghost' | 'primary' | 'inverse';
  size?: number;
  label: string;
  onClick?: () => void;
}
