type RegionFlagProps = {
  code: string | null | undefined;
  className?: string;
  title?: string;
};

/** Renders a country flag image for a 2-letter ISO code (emoji flags are unreliable on Windows). */
export function RegionFlag({ code, className, title }: RegionFlagProps) {
  const normalized = code?.trim().toUpperCase();
  if (!normalized || !/^[A-Z]{2}$/.test(normalized)) {
    return null;
  }

  const lower = normalized.toLowerCase();
  const label = title || `${normalized} flag`;

  return (
    // eslint-disable-next-line @next/next/no-img-element -- small remote flag asset; avoid next/image domain config
    <img
      src={`https://flagcdn.com/40x30/${lower}.png`}
      srcSet={`https://flagcdn.com/80x60/${lower}.png 2x`}
      width={28}
      height={21}
      alt={label}
      title={label}
      loading="lazy"
      decoding="async"
      className={
        className ??
        "inline-block h-[1.35rem] w-[1.8rem] shrink-0 rounded-sm object-cover shadow-sm ring-1 ring-black/10"
      }
    />
  );
}
