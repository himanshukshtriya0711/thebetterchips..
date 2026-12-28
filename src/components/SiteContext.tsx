"use client";

import { createContext, type ReactNode, useContext } from "react";
import { SITE, type Site } from "@/content";

const Context = createContext<Site>(SITE);

/** Hands the current content (with the changes made in the admin panel) to every component. */
export function SiteProvider({ site, children }: { site: Site; children: ReactNode }) {
  return <Context value={site}>{children}</Context>;
}
export const useSite = () => useContext(Context);
