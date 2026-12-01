import Link from 'next/link';
import type { ReactNode } from 'react';
import Icon, { type IconName } from './Icon';

type Variant = 'primary' | 'ink' | 'outline' | 'ghost';
type Size = 'sm' | 'md' | 'lg';

/**
 * A link styled as a button. Red `primary` is the page's one main action ("Get a free quote"); `ink` is
 * the phone button; `outline` and `ghost` are secondary. tel:/mailto:/external hrefs render a plain <a>
 * (AnalyticsClicks tracks them by href); internal ones use next/link.
 */
export default function Button({
  href,
  children,
  variant = 'primary',
  size = 'md',
  icon,
  block = false,
  className = '',
  ...rest
}: {
  href: string;
  children: ReactNode;
  variant?: Variant;
  size?: Size;
  icon?: IconName;
  block?: boolean;
  className?: string;
  'data-office'?: string;
  'data-track-position'?: string;
  target?: string;
  rel?: string;
}) {
  const cls = [
    'dd-btn',
    `dd-btn-${variant}`,
    size !== 'md' ? `is-${size}` : '',
    block ? 'is-block' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');
  const content = (
    <>
      {icon && <Icon name={icon} size={size === 'lg' ? 22 : 20} />}
      {children}
    </>
  );
  if (/^(tel:|mailto:|https?:)/.test(href)) {
    return (
      <a href={href} className={cls} {...rest}>
        {content}
      </a>
    );
  }
  return (
    <Link href={href} className={cls} {...rest}>
      {content}
    </Link>
  );
}

/** "Read more →" style text link. */
export function ArrowLink({ href, children, className = '' }: { href: string; children: ReactNode; className?: string }) {
  return (
    <Link href={href} className={`dd-link ${className}`}>
      {children}
      <span aria-hidden="true">→</span>
    </Link>
  );
}
