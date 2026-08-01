/**
 * Primary call-to-action button in the brand gradient, plus secondary/ghost/outline variants.
 * @startingPoint section="Components" subtitle="Primary, secondary, ghost, outline buttons" viewport="700x140"
 */
export interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'ghost' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  icon?: React.ReactNode;
  children: React.ReactNode;
  onClick?: () => void;
}
