/**
 * Toggle switch for binary settings (notifications, visibility).
 * @startingPoint section="Components" subtitle="On/off toggle" viewport="400x100"
 */
export interface SwitchProps {
  checked?: boolean;
  onChange?: (checked: boolean) => void;
}
