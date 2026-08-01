/**
 * Labeled native select dropdown.
 * @startingPoint section="Components" subtitle="Dropdown select" viewport="500x140"
 */
export interface SelectProps {
  label?: string;
  options?: string[];
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLSelectElement>) => void;
}
