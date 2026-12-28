"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Logo from "@/components/Logo";
import { logOutAction } from "./actions";
import styles from "./admin.module.css";

const TABS = [["/admin", "Orders"], ["/admin/products", "Products"], ["/admin/content", "Site content"], ["/admin/seo", "SEO"]];

export default function Nav() {
  const path = usePathname();
  return (
    <header className={styles.bar}>
      <Link href="/admin" prefetch={false} className={styles.logo}><Logo /></Link>
      <nav aria-label="Admin">{TABS.map(([href, label]) => <Link key={href} href={href} prefetch={false} aria-current={path === href ? "page" : undefined}>{label}</Link>)}</nav>
      <div className={styles.barEnd}>
        <a href="/" target="_blank">View site</a>
        <form action={logOutAction}><button>Log out</button></form>
      </div>
    </header>
  );
}
