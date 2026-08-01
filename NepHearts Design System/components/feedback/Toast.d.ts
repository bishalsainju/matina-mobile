/**
 * Transient inline notification bar.
 * @startingPoint section="Components" subtitle="Toast notification" viewport="500x100"
 */
export interface ToastProps {
  tone?: 'navy' | 'success' | 'danger';
  children: React.ReactNode;
}
