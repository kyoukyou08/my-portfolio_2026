"use client";

import type { FormEvent } from "react";

export default function ContactForm({ recipientEmail }: { recipientEmail: string }) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") ?? "");
    const email = String(formData.get("email") ?? "");
    const message = String(formData.get("message") ?? "");
    const subject = `Portfolio inquiry from ${name}`;
    const body = `Name: ${name}\nEmail: ${email}\n\n${message}`;

    window.location.href = `mailto:${recipientEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  return (
    <form className="contact-form" onSubmit={handleSubmit}>
      <div className="contact-form-row">
        <label className="contact-field">
          <span>NAME</span>
          <input name="name" type="text" autoComplete="name" required />
        </label>
        <label className="contact-field">
          <span>EMAIL</span>
          <input name="email" type="email" autoComplete="email" required />
        </label>
      </div>
      <label className="contact-field">
        <span>MESSAGE</span>
        <textarea name="message" rows={5} required />
      </label>
      <div className="contact-form-footer">
        <p>送信ボタンを押すとメールアプリが開きます。</p>
        <button className="contact-submit" type="submit">
          OPEN EMAIL <span aria-hidden="true">↗</span>
        </button>
      </div>
    </form>
  );
}
