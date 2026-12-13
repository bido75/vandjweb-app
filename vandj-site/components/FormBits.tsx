"use client";
import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import { field, label as labelCls } from "@/lib/ui";
import { Icon } from "./Icon";

type Common = { label: string; name: string; error?: string; hint?: string; optional?: boolean };

function Wrap({ label, name, error, hint, optional, children }: Common & { children: ReactNode }) {
  return (
    <div>
      <label htmlFor={name} className={labelCls}>
        {label} {optional && <span className="font-normal text-slate">(optional)</span>}
      </label>
      {children}
      {hint && !error && <p id={`${name}-hint`} className="mt-1.5 text-[13px] text-slate">{hint}</p>}
      {error && <p id={`${name}-err`} className="mt-1.5 text-[13px] font-medium text-danger">{error}</p>}
    </div>
  );
}

const aria = (name: string, error?: string, hint?: string) => ({
  id: name, name, "aria-invalid": error ? true : undefined,
  "aria-describedby": error ? `${name}-err` : hint ? `${name}-hint` : undefined,
});

export function Input({ label, name, error, hint, optional, ...rest }: Common & InputHTMLAttributes<HTMLInputElement>) {
  return <Wrap {...{ label, name, error, hint, optional }}><input {...aria(name, error, hint)} {...rest} className={field} /></Wrap>;
}
export function Textarea({ label, name, error, hint, optional, ...rest }: Common & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <Wrap {...{ label, name, error, hint, optional }}><textarea {...aria(name, error, hint)} rows={5} {...rest} className={field} /></Wrap>;
}
export function Select({ label, name, error, hint, optional, children, ...rest }: Common & SelectHTMLAttributes<HTMLSelectElement>) {
  return <Wrap {...{ label, name, error, hint, optional }}><select {...aria(name, error, hint)} {...rest} className={field}>{children}</select></Wrap>;
}

// Visually hidden field that bots fill in and people never see.
export function Honeypot() {
  return (
    <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
      <label>Leave this empty<input type="text" name="website" tabIndex={-1} autoComplete="off" /></label>
    </div>
  );
}

export function FormError({ message }: { message: string }) {
  if (!message) return null;
  return <p role="alert" className="rounded-lg border border-danger/30 bg-danger-soft px-4 py-3 text-[14.5px] font-medium text-danger">{message}</p>;
}

export function Success({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div role="status" className="rounded-2xl border border-ok/30 bg-ok-soft p-7">
      <span className="grid h-11 w-11 place-items-center rounded-full bg-ok text-white"><Icon name="check" /></span>
      <h3 className="mt-4 font-display text-[22px] font-bold text-ink">{title}</h3>
      <div className="mt-2 text-[15.5px] leading-relaxed text-ink/80">{children}</div>
    </div>
  );
}

export async function postJson(url: string, body: unknown) {
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, data } as { ok: boolean; status: number; data: { error?: string; fields?: Record<string, string>; url?: string; marketingSaved?: boolean } };
}
