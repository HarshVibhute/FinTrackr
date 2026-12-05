import { useState } from "react";
import { Button, Form, Input, Tabs } from "antd";
import { GoogleOutlined, WalletOutlined } from "@ant-design/icons";
import { toast } from "react-toastify";
import { isFirebaseConfigured, loginWithEmail, loginWithGoogle, registerWithEmail } from "../firebase/firebase";

export default function AuthScreen() {
  const [busy, setBusy] = useState(false);

  async function handleSubmit(values, mode) {
    if (!isFirebaseConfigured) {
      toast.info("Add your Firebase settings to .env to enable account sign-in. You can use demo mode for now.");
      return;
    }
    setBusy(true);
    try {
      if (mode === "signup") await registerWithEmail(values.name, values.email, values.password);
      else await loginWithEmail(values.email, values.password);
      toast.success(mode === "signup" ? "Account created!" : "Welcome back!");
    } catch (error) {
      toast.error(error.message || "Authentication failed.");
    } finally {
      setBusy(false);
    }
  }

  async function handleGoogle() {
    if (!isFirebaseConfigured) return toast.info("Configure Firebase first to enable Google sign-in.");
    setBusy(true);
    try {
      await loginWithGoogle();
      toast.success("Signed in with Google!");
    } catch (error) {
      toast.error(error.message || "Google sign-in failed.");
    } finally {
      setBusy(false);
    }
  }

  const form = (mode) => (
    <Form layout="vertical" onFinish={(values) => handleSubmit(values, mode)} requiredMark={false}>
      {mode === "signup" && <Form.Item label="Your name" name="name" rules={[{ required: true, message: "Enter your name" }]}><Input size="large" placeholder="Harsh Vibhute" /></Form.Item>}
      <Form.Item label="Email address" name="email" rules={[{ required: true, type: "email", message: "Enter a valid email" }]}><Input size="large" placeholder="you@example.com" /></Form.Item>
      <Form.Item label="Password" name="password" rules={[{ required: true, min: 6, message: "Use at least 6 characters" }]}><Input.Password size="large" placeholder="At least 6 characters" /></Form.Item>
      <Button type="primary" htmlType="submit" size="large" block loading={busy}>{mode === "signup" ? "Create account" : "Sign in"}</Button>
    </Form>
  );

  return (
    <main className="auth-page">
      <section className="auth-visual">
        <div className="brand light"><span className="brand-icon"><WalletOutlined /></span> FinTrackr</div>
        <div className="visual-copy">
          <span className="eyebrow">YOUR MONEY, IN FOCUS</span>
          <h1>Make every<br />rupee count.</h1>
          <p>A clearer view of your money starts with one simple habit: tracking it.</p>
          <div className="visual-card">
            <span>Monthly overview</span><strong>₹ 48,250</strong><small>You're building better money habits.</small>
            <div className="mini-bars"><i /><i /><i /><i /><i /><i /><i /><i /></div>
          </div>
        </div>
        <span className="visual-footer">Simple. Thoughtful. Financially confident.</span>
      </section>
      <section className="auth-form-side">
        <div className="auth-form-wrap">
          <div className="brand mobile-brand"><span className="brand-icon"><WalletOutlined /></span> FinTrackr</div>
          <span className="eyebrow">WELCOME TO FINTRACKR</span>
          <h2>Take control of your finances.</h2>
          <p className="muted">Sign in or create an account to get started.</p>
          <Tabs centered items={[
            { key: "login", label: "Sign in", children: form("login") },
            { key: "signup", label: "Create account", children: form("signup") }
          ]} />
          <div className="or-divider"><span>OR</span></div>
          <Button size="large" block icon={<GoogleOutlined />} onClick={handleGoogle} loading={busy}>Continue with Google</Button>
          {!isFirebaseConfigured && <p className="demo-note">Firebase isn't configured yet. You can still explore the dashboard in demo mode.</p>}
        </div>
      </section>
    </main>
  );
}