import type { ReactNode } from 'react';

export default function Page({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return <main className={className}>{children}</main>;
}
