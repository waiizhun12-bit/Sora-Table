import type { SVGProps } from 'react';

type SocialIconProps = SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function Instagram({ size = 24, ...props }: SocialIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <rect width="18" height="18" x="3" y="3" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function Facebook({ size = 24, ...props }: SocialIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      {...props}
    >
      <path d="M14 8.5V7c0-.83.67-1.5 1.5-1.5H17V3h-2.2C12.7 3 11 4.7 11 6.8v1.7H8.5V11H11v10h3V11h2.5l.5-2.5H14Z" />
    </svg>
  );
}
