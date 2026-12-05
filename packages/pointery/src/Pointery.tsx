"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import type { PointeryProps } from "./types.js";
import { PointeryUI } from "./PointeryUI.js";

export { pulse } from "./PointeryUI.js";

/** `<Pointery/>` for the Next.js App Router: navigates with `next/navigation`.
 *  Outside the App Router, import `Pointery` from `pointery/react` instead. */
export default function Pointery(props: PointeryProps) {
  const router = useRouter();
  const push = useCallback((href: string) => router.push(href as never), [router]);
  return <PointeryUI {...props} navigate={props.navigate ?? push} />;
}
