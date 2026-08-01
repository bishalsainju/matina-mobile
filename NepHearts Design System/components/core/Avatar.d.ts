/**
 * Circular profile photo (or initials fallback) with optional online-status dot.
 * @startingPoint section="Components" subtitle="Profile photo with online dot" viewport="500x120"
 */
export interface AvatarProps {
  src?: string;
  name?: string;
  size?: number;
  online?: boolean;
}
