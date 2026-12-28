import styles from "@/admin/admin.module.css";
import Nav from "@/admin/Nav";

/** Only the frame. Each page checks the login itself. */
export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Nav />
      <main className={styles.main}>{children}</main>
    </>
  );
}
