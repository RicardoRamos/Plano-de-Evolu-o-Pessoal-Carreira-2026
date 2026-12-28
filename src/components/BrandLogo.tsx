interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<BrandLogoProps['size']>, string> = {
  sm: 'w-[128px] h-[36px]',
  md: 'w-[154px] h-[44px]',
  lg: 'w-[172px] h-[48px]',
};

/**
 * Renders the user-provided Hub Estratégico transparent PNG logo.
 * The source artwork is 2048x2048 with vertical whitespace and white text,
 * so we frame it tightly to the horizontal mark and adapt contrast in light mode
 * while keeping the original pixels untouched in dark mode.
 */
export function BrandLogo({ size = 'md', className = '' }: BrandLogoProps) {
  return (
    <span
      className={`relative inline-flex items-center overflow-hidden shrink-0 select-none ${SIZE_CLASSES[size]} ${className}`}
    >
      <img
        src="/assets/aistudio/Gemini_Generated_Image_76c391908a007085_6868e3de.png"
        alt="Hub Estratégico"
        className="w-full h-full object-cover object-center invert hue-rotate-180 dark:invert-0 dark:hue-rotate-0"
      />
    </span>
  );
}
