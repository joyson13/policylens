import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = { title: 'PolicyLens — understand what changed', description: 'Plain-language policy comparison.' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body>{children}</body></html>; }
