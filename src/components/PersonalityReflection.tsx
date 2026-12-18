import type { PersonalityReflectionData } from '../data/personal';

interface PersonalityReflectionProps {
  reflection: PersonalityReflectionData;
}

/**
 * Quiet editorial callout rendered once on each of the six After Hours interest pages,
 * placed after the main story and any genuine gallery/content, before the next/previous navigation.
 */
export function PersonalityReflection({ reflection }: PersonalityReflectionProps) {
  return (
    <aside className="personality-reflection" aria-labelledby="personality-reflection-heading">
      <p className="personality-reflection-eyebrow">What this says about me</p>
      <h2 id="personality-reflection-heading" className="personality-reflection-headline">
        {reflection.headline}
      </h2>
      <p className="personality-reflection-copy">{reflection.copy}</p>
    </aside>
  );
}
