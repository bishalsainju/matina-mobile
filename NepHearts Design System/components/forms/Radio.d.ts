/**
 * Single-select radio button with label.
 * @startingPoint section="Components" subtitle="Radio option" viewport="400x100"
 */
export interface RadioProps {
  label?: string;
  checked?: boolean;
  onChange?: () => void;
}
