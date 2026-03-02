import React, { useState } from "react";
import "./ContactPage.css";

const API_BASE_URL = "http://localhost:8000/api";

const getCookie = (name: string): string | null => {
  const match = document.cookie
    .split(";")
    .map((v) => v.trim())
    .find((v) => v.startsWith(`${name}=`));
  if (!match) return null;
  return decodeURIComponent(match.substring(name.length + 1));
};

async function warmupCsrf(): Promise<void> {
  // backend 側が csrftoken cookie を返す
  try {
    await fetch(`${API_BASE_URL}/auth/csrf/`, {
      method: "GET",
      credentials: "include",
    });
  } catch {
    // 無視
  }
}

const ContactPage: React.FC = () => {
  const [category, setCategory] = useState("general");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const [busy, setBusy] = useState(false);
  const [okMsg, setOkMsg] = useState<string | null>(null);
  const [ngMsg, setNgMsg] = useState<string | null>(null);

  const submit = async () => {
    setBusy(true);
    setOkMsg(null);
    setNgMsg(null);

    try {
      await warmupCsrf();
      const csrftoken = getCookie("csrftoken") || "";

      const res = await fetch(`${API_BASE_URL}/contact/`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          ...(csrftoken ? { "X-CSRFToken": csrftoken } : {}),
        },
        body: JSON.stringify({ category, name, email, message }),
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || `HTTP ${res.status}`);
      }

      setOkMsg("送信しました。管理者が確認します。");
      setCategory("general");
      setName("");
      setEmail("");
      setMessage("");
    } catch (e) {
      console.error(e);
      setNgMsg("送信に失敗しました。ログイン状態や入力内容を確認してください。");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="contact-wrap">
      <h1 className="contact-title">お問い合わせ</h1>

      <div className="contact-card">
        <label className="contact-label">種別</label>
        <select
          className="contact-input"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="general">一般</option>
          <option value="trouble">不具合</option>
          <option value="trade">取引について</option>
        </select>

        <label className="contact-label">お名前（任意）</label>
        <input
          className="contact-input"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="例：テスト太郎"
        />

        <label className="contact-label">メール（任意）</label>
        <input
          className="contact-input"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="例：test@example.com"
        />

        <label className="contact-label">内容（必須）</label>
        <textarea
          className="contact-textarea"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="お問い合わせ内容を入力してください"
        />

        <button
          className="contact-button"
          onClick={submit}
          disabled={busy || !message.trim()}
        >
          {busy ? "送信中..." : "送信"}
        </button>

        {okMsg && <p className="contact-ok">{okMsg}</p>}
        {ngMsg && <p className="contact-ng">{ngMsg}</p>}
      </div>
    </div>
  );
};

export default ContactPage;
