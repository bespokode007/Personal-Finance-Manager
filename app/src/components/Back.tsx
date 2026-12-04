import Link from "next/link";

export const Back = ({ href, label }: { href: string; label: string }) => (
  <Link href={href} className="back">‹ {label}</Link>
);
