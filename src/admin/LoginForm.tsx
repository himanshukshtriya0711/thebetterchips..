"use client";

import { useActionState } from "react";
import { logInAction } from "./actions";
import styles from "./admin.module.css";

export default function LoginForm() {
  const [problem, action, busy] = useActionState(logInAction, undefined);
  return (
    <form action={action}>
      <label>Password<input name="password" type="password" autoComplete="current-password" required autoFocus /></label>
      <p role="alert" className={styles.wrong}>{problem}</p>
      <button className={styles.save} disabled={busy}>{busy ? "Logging in…" : "Log in"}</button>
    </form>
  );
}
