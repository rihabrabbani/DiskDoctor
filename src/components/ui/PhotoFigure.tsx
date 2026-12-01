import { getImageProps, type StaticImageData } from 'next/image';
import { LAB_PHOTOS, photoText, type LabPhotoCode } from '@/data/labPhotos';

/**
 * A real photo in a fixed aspect-ratio box (no layout shift), served by next/image (WebP/AVIF, responsive
 * sizes), with its caption. Pass a lab photo `code` (alt/caption from labPhotos.ts; `va` picks the
 * Virginia-safe wording) or any `src` + `alt`. `priority` for the hero image (eager + fetchpriority high).
 */
export default function PhotoFigure({
  code,
  src,
  alt,
  caption,
  sizes,
  aspect = '3 / 2',
  priority = false,
  position,
  va = false,
  bleed = false,
  className = '',
}: {
  code?: LabPhotoCode;
  src?: StaticImageData | string;
  alt?: string;
  /** Caption text, or false for none. A lab photo uses its own caption by default. */
  caption?: string | false;
  sizes: string;
  aspect?: string;
  priority?: boolean;
  position?: string;
  va?: boolean;
  bleed?: boolean;
  className?: string;
}) {
  const lab = code ? LAB_PHOTOS[code] : undefined;
  const text = code ? photoText(code, va) : undefined;
  const image = lab?.src ?? src;
  if (!image) return null;
  const altText = alt ?? text?.alt ?? '';
  const captionText = caption === false ? undefined : (caption ?? text?.caption);
  const { props } = getImageProps({
    src: image,
    alt: altText,
    fill: true,
    sizes,
    // Next 16: `preload` replaces the deprecated `priority`. getImageProps only returns <img> props, so the
    // hero image is loaded eagerly with fetchpriority=high (the <link rel=preload> needs <Image>).
    loading: priority ? 'eager' : 'lazy',
    fetchPriority: priority ? 'high' : undefined,
  });
  return (
    <figure className={`dd-figure ${bleed ? 'is-bleed' : ''} ${className}`.trim()}>
      <div className="dd-figure-media" style={{ aspectRatio: aspect }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- getImageProps output: no client JS */}
        <img {...props} alt={altText} style={position ? { ...props.style, objectPosition: position } : props.style} />
      </div>
      {captionText && <figcaption>{captionText}</figcaption>}
    </figure>
  );
}
