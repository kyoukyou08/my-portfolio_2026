import Link from "next/link";

export default function NotFound() {
  return <div className="section-wrap page-shell"><p className="eyebrow">ERROR</p><h1 className="section-heading">Missing</h1><Link className="text-link" href="/">BACK HOME ↗</Link></div>;
}
