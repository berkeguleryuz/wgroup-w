import Image from "next/image";

/**
 * 3D icons for the marketing pages. All five are rendered from one scene (same
 * camera, lights and brand-colored materials) with a transparent background, so
 * a single file works in both themes. They are decorative: the text next to
 * them carries the meaning. Inside a `group`, the icon lifts slightly on hover.
 */
function Icon3D({
  name,
  size,
  className,
}: {
  name: "seat" | "invites" | "reports" | "invoice" | "mail";
  size: number;
  className: string;
}) {
  return (
    <Image
      src={`/icons/${name}.webp`}
      alt=""
      width={size}
      height={size}
      unoptimized // already 256px WebP files under 10 KB
      className={`${className} shrink-0 drop-shadow-[0_5px_7px_rgb(var(--shadow-rgb)/0.2)] transition-transform duration-300 ease-out group-hover:-translate-y-1`}
    />
  );
}

/** Seat-based pricing: a cinema armchair. */
export function SeatIcon() {
  return <Icon3D name="seat" size={80} className="h-20 w-20" />;
}

/** Bulk invites: a group of three people. */
export function InviteIcon() {
  return <Icon3D name="invites" size={80} className="h-20 w-20" />;
}

/** Department reports: rising bars on a base. */
export function ReportIcon() {
  return <Icon3D name="reports" size={80} className="h-20 w-20" />;
}

/** One panel, one invoice: a document with a check badge. */
export function InvoiceIcon() {
  return <Icon3D name="invoice" size={80} className="h-20 w-20" />;
}

/** Talk to sales: a sealed envelope. */
export function MailIcon() {
  return <Icon3D name="mail" size={48} className="h-12 w-12" />;
}
