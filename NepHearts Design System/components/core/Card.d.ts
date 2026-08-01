/**
 * Generic content container — white surface, 20px radius, hairline border, soft shadow.
 * @startingPoint section="Components" subtitle="White surface container" viewport="500x220"
 */
export interface CardProps {
  children: React.ReactNode;
  padding?: string;
  style?: React.CSSProperties;
}
