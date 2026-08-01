/**
 * Small status/count pill — online status, new-match count, verified badge.
 * @startingPoint section="Components" subtitle="Status pill" viewport="500x100"
 */
export interface BadgeProps {
  tone?: 'primary' | 'success' | 'navy' | 'mist';
  children: React.ReactNode;
}
