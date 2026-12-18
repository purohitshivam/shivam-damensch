interface WordmarkProps {
  size?: 'header' | 'footer';
  className?: string;
}

/**
 * Original typographic wordmark for DaSHIVAM (capital D, lowercase a, uppercase SHIVAM).
 * Uses the existing licensed editorial sans-serif with optically balanced tracking,
 * single solid color per mode, and zero decorative effects or copied brand paths.
 */
export function Wordmark({ size = 'header', className = '' }: WordmarkProps) {
  return (
    <span className={`dashivam-wordmark dashivam-wordmark-${size} ${className}`.trim()}>
      DaSHIVAM
    </span>
  );
}
