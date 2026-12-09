// src/components/global/MasquerSur.jsx
'use client';

import { usePathname } from "next/navigation";

export default function MasquerSur({ chemins, children }) {
  const pathname = usePathname();
  return chemins.includes(pathname) ? null : children;
}