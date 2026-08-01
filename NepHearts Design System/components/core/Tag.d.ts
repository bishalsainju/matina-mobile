/**
 * Selectable filter/interest chip — toggles into the gradient fill when selected.
 * @startingPoint section="Components" subtitle="Selectable filter chip" viewport="500x100"
 */
export interface TagProps {
  selected?: boolean;
  children: React.ReactNode;
  onClick?: () => void;
}
