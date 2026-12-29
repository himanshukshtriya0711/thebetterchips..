import { Suspense } from "react";
import { redirect } from "next/navigation";
import styles from "@/admin/admin.module.css";
import LoginForm from "@/admin/LoginForm";
import Skeleton from "@/admin/Skeleton";
import Logo from "@/components/Logo";
import { canLogIn, isAdmin } from "@/server/auth";
import { hasDb } from "@/server/db";

async function Login() {
  if (await isAdmin()) redirect("/admin");
  if (!hasDb()) return <p>Set <code>DATABASE_URL</code> on the server first. The steps are in <code>.env.example</code>.</p>;
  if (!canLogIn()) return <p>Set <code>ADMIN_PASSWORD</code> on the server first, with at least 10 characters. Then restart the site.</p>;
  return <LoginForm />;
}

export default function LoginPage() {
  return (
    <main className={styles.login}>
      <div className={styles.loginLogo}><Logo bang="#fff" /></div>
      <h1>Admin</h1>
      <Suspense fallback={<Skeleton of="login" />}><Login /></Suspense>
    </main>
  );
}
