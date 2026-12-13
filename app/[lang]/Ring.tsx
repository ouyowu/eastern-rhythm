"use client";

import dynamic from "next/dynamic";
import type { RingToken } from "./Ring3D";

const Ring3D = dynamic(() => import("./Ring3D"), {
  ssr: false,
  loading: () => <div className="ring-skeleton" aria-hidden="true" />,
});

export function Ring({ items }: { items: RingToken[] }) {
  return <Ring3D items={items} />;
}
