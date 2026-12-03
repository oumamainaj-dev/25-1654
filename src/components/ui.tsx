import type { ReactNode, MouseEvent as ReactMouseEvent } from "react";
import { Link } from "react-router-dom";
import { Car, ImageOff } from "lucide-react";
import { useState } from "react";
import { img } from "../data/vehicles";

/* ── Photo with a graceful fallback ─────────────────────────── */

export function Photo({
  id,
  w,
  h,
  alt,
  className = "",
  imgClass = "",
}: {
  id: string;
  w: number;
  h: number;
  alt: string;
  className?: string;
  imgClass?: string;
}) {
  const [failed, setFailed] = useState(false);
  const missing = !id;
  return (
    <div className={"relative overflow-hidden bg-paper-deep " + className}>
      {failed || missing ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-paper-deep text-faint">
          <ImageOff strokeWidth={1.5} className="h-6 w-6" />
          <span className="px-3 text-center font-mono text-[10px] uppercase tracking-widest">{missing ? "Photo coming soon" : alt}</span>
        </div>
      ) : (
        <img
          src={img(id, w, h)}
          alt={alt}
          loading="lazy"
          onError={() => setFailed(true)}
          className={"h-full w-full object-cover " + imgClass}
        />
      )}
    </div>
  );
}

/* ── Buttons ────────────────────────────────────────────────── */

const BTN: Record<string, string> = {
  flame: "bg-flame text-white hover:bg-flame-deep border-flame hover:border-flame-deep",
  ink: "bg-ink text-paper hover:bg-ink-soft border-ink hover:border-ink-soft",
  outline: "bg-transparent text-ink hover:bg-paper-deep border-ink",
  soft: "bg-card text-ink hover:bg-paper-deep border-border",
  acacia: "bg-acacia text-white hover:bg-ink border-acacia hover:border-ink",
  sky: "bg-sky text-white hover:bg-ink border-sky hover:border-ink",
};

const SIZE: Record<string, string> = {
  sm: "h-9 px-3.5 text-[13px]",
  md: "h-11 px-5 text-sm",
  lg: "h-13 px-7 text-[15px]",
};

export function Button({
  children,
  variant = "flame",
  size = "md",
  to,
  href,
  className = "",
  onClick,
  type = "button",
  disabled,
}: {
  children: ReactNode;
  variant?: keyof typeof BTN | string;
  size?: "sm" | "md" | "lg";
  to?: string;
  /** External / tel: / mailto: / WhatsApp link — rendered as a plain anchor. */
  href?: string;
  className?: string;
  onClick?: (e: ReactMouseEvent<HTMLElement>) => void;
  type?: "button" | "submit";
  disabled?: boolean;
}) {
  const cls =
    "inline-flex items-center justify-center gap-2 rounded-pill border font-medium tracking-tight transition-colors disabled:cursor-not-allowed disabled:opacity-45 " +
    (BTN[variant] ?? BTN.flame) +
    " " +
    SIZE[size] +
    " " +
    className;
  if (href) {
    const external = /^https?:/i.test(href);
    return (
      <a
        href={href}
        className={cls}
        onClick={onClick}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        {children}
      </a>
    );
  }
  if (to) {
    return (
      <Link to={to} className={cls} onClick={onClick}>
        {children}
      </Link>
    );
  }
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={cls}>
      {children}
    </button>
  );
}

/* ── Chips, labels, section heads ───────────────────────────── */

export function Chip({
  children,
  tint = "bg-paper-deep",
  text = "text-ink-soft",
  className = "",
}: {
  children: ReactNode;
  tint?: string;
  text?: string;
  className?: string;
}) {
  return (
    <span
      className={
        "inline-flex items-center gap-1.5 rounded-pill px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] " +
        tint +
        " " +
        text +
        " " +
        className
      }
    >
      {children}
    </span>
  );
}

export function Eyebrow({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <p className={"font-mono text-[11px] uppercase tracking-[0.22em] text-muted " + className}>{children}</p>
  );
}

export function SectionHead({
  eyebrow,
  title,
  lead,
  action,
  align = "left",
}: {
  eyebrow?: string;
  title: ReactNode;
  lead?: string;
  action?: ReactNode;
  align?: "left" | "center";
}) {
  return (
    <div
      className={
        align === "center"
          ? "mx-auto max-w-2xl text-center"
          : "flex flex-col gap-5 md:flex-row md:items-end md:justify-between"
      }
    >
      <div className={align === "center" ? "" : "max-w-2xl"}>
        {eyebrow ? <Eyebrow className="mb-3">{eyebrow}</Eyebrow> : null}
        <h2 className="font-display text-3xl leading-[1.05] font-semibold tracking-tight text-ink md:text-[2.6rem]">
          {title}
        </h2>
        {lead ? <p className="mt-4 text-[15px] leading-relaxed text-muted">{lead}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

export function Section({
  children,
  className = "",
  id,
}: {
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <section id={id} className={"px-6 md:px-10 " + className}>
      <div className="mx-auto w-full max-w-[1220px]">{children}</div>
    </section>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={"rounded-card border border-border bg-card " + className}>{children}</div>
  );
}

/* ── Form atoms ─────────────────────────────────────────────── */

export function Field({
  label,
  children,
  hint,
  className = "",
}: {
  label: string;
  children: ReactNode;
  hint?: string;
  className?: string;
}) {
  return (
    <label className={"block " + className}>
      <span className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.16em] text-muted">{label}</span>
      {children}
      {hint ? <span className="mt-1.5 block text-xs text-faint">{hint}</span> : null}
    </label>
  );
}

export const inputCls =
  "h-11 w-full rounded-md border border-border bg-card px-3.5 text-sm text-ink placeholder:text-faint focus:border-ink focus:outline-none";

export const selectCls = inputCls + " appearance-none pr-9";

export function StatusDot({ status }: { status: string }) {
  const map: Record<string, string> = {
    Available: "bg-acacia",
    "In transit": "bg-sky",
    Reserved: "bg-gold-bright",
    "Arriving soon": "bg-clay",
  };
  return <span className={"inline-block h-1.5 w-1.5 rounded-pill " + (map[status] ?? "bg-faint")} />;
}

export function Stars({ n, className = "" }: { n: number; className?: string }) {
  return (
    <span className={"font-mono text-[11px] tracking-tight text-gold " + className}>
      {"★".repeat(Math.round(n))}
      <span className="text-border">{"★".repeat(5 - Math.round(n))}</span>
    </span>
  );
}

export function CarMark({ className = "" }: { className?: string }) {
  return (
    <span className={"inline-flex items-center gap-2 " + className}>
      <span className="flex h-8 w-8 items-center justify-center rounded-md bg-flame">
        <Car strokeWidth={2} className="h-4.5 w-4.5 text-white" />
      </span>
      <span className="font-display text-lg leading-none font-semibold tracking-tight">
        Tesco<span className="text-flame">Auto</span>
      </span>
    </span>
  );
}