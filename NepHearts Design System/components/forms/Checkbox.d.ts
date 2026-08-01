/**
 * Checkbox with gradient-filled checked state.
 * @startingPoint section="Components" subtitle="Checkbox with label" viewport="400x100"
 */
export interface CheckboxProps {
  label?: string;
  checked?: boolean;
  onChange?: (checked: boolean) => void;
}
