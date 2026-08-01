/**
 * Underline-style tab bar for switching between sections.
 * @startingPoint section="Components" subtitle="Underline tab bar" viewport="500x100"
 */
export interface TabsProps {
  tabs: string[];
  active: string;
  onChange?: (tab: string) => void;
}
