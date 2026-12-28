import type { Metadata } from "next";
import styles from "@/admin/admin.module.css";

export const metadata: Metadata = { title: "Admin: The Better Chips", robots: { index: false, follow: false } };

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return <div className={styles.admin}>{children}</div>;
}
