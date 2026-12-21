import { cn } from '@/lib/cn';

type IconProps = {
  className?: string;
};

export function IconPlus({ className }: IconProps) {
  return (
    <svg className={cn('h-4 w-4', className)} viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M10 4v12M4 10h12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function IconTrash({ className }: IconProps) {
  return (
    <svg className={cn('h-4 w-4', className)} viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M5 6h10M8 6V4.8A.8.8 0 0 1 8.8 4h2.4a.8.8 0 0 1 .8.8V6m-6 0 .6 9.2A1.2 1.2 0 0 0 7.8 16.4h4.4a1.2 1.2 0 0 0 1.2-1.2L14 6"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function IconSearch({ className }: IconProps) {
  return (
    <svg className={cn('h-4 w-4', className)} viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <circle cx="9" cy="9" r="5.2" stroke="currentColor" strokeWidth="1.6" />
      <path d="M13 13.2 16.4 16.6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function IconArrowLeft({ className }: IconProps) {
  return (
    <svg className={cn('h-4 w-4', className)} viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M12.5 4.5 7 10l5.5 5.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function IconBowl({ className }: IconProps) {
  return (
    <svg className={cn('h-6 w-6', className)} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 11h16c0 5-3.6 8-8 8s-8-3-8-8Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path d="M8 11c.4-2.4 2-4 4-4s3.6 1.6 4 4" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  );
}

export function IconLeaf({ className }: IconProps) {
  return (
    <svg className={cn('h-6 w-6', className)} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M5 19c8 0 14-6 14-14-8 0-14 6-14 14Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path d="M9 15c2-2 5-4 8-5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

export function IconCalendar({ className }: IconProps) {
  return (
    <svg className={cn('h-6 w-6', className)} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="4" y="5" width="16" height="15" rx="2.5" stroke="currentColor" strokeWidth="1.7" />
      <path
        d="M8 3.5V7M16 3.5V7M4 10h16"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}
