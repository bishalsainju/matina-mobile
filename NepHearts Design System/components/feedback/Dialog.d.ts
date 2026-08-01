/**
 * Centered modal dialog with blurred scrim — used for match celebrations, confirmations.
 * @startingPoint section="Components" subtitle="Modal dialog with scrim" viewport="500x300"
 */
export interface DialogProps {
  open: boolean;
  title?: string;
  children: React.ReactNode;
  onClose?: () => void;
}
