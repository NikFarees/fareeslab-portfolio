"use client";

import { useEffect } from "react";
import { SKIP_KEY } from "@/components/Analytics";

/** Opening the private page marks this browser as the owner's, so its visits stop counting. */
export default function SkipMe() {
  useEffect(() => { try { localStorage.setItem(SKIP_KEY, "1"); } catch { /* private mode */ } }, []);
  return null;
}
