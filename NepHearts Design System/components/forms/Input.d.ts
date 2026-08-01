/**
 * Labeled text input with optional error message.
 * @startingPoint section="Components" subtitle="Labeled text field" viewport="500x140"
 */
export interface InputProps {
  label?: string;
  placeholder?: string;
  type?: string;
  value?: string;
  error?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
}
