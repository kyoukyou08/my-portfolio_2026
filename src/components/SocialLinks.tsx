type SocialPlatform = "github" | "instagram" | "x";

const socialLinks: { label: string; href: string; platform: SocialPlatform }[] = [
  { label: "GitHub", href: "https://github.com/kyoukyou08", platform: "github" },
  { label: "Instagram", href: "https://www.instagram.com/", platform: "instagram" },
  { label: "X", href: "https://x.com/", platform: "x" },
];

function SocialIcon({ platform }: { platform: SocialPlatform }) {
  return (
    <svg className="social-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      {platform === "github" && (
        <path
          fill="currentColor"
          d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.55.1.76-.24.76-.54v-2.07c-3.1.67-3.76-1.32-3.76-1.32-.5-1.29-1.24-1.63-1.24-1.63-1.01-.69.08-.68.08-.68 1.12.08 1.7 1.15 1.7 1.15 1 1.71 2.64 1.22 3.28.93.1-.72.39-1.22.71-1.5-2.48-.29-5.08-1.24-5.08-5.51 0-1.22.43-2.21 1.15-2.99-.12-.28-.5-1.42.11-2.96 0 0 .94-.3 3.06 1.14a10.6 10.6 0 0 1 5.57 0c2.12-1.44 3.06-1.14 3.06-1.14.61 1.54.23 2.68.11 2.96.72.78 1.15 1.77 1.15 2.99 0 4.28-2.61 5.22-5.1 5.5.4.35.76 1.02.76 2.07v3.06c0 .3.2.64.77.54A11.1 11.1 0 0 0 12 .9Z"
        />
      )}
      {platform === "instagram" && (
        <>
          <rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="12" cy="12" r="4.1" fill="none" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="17.6" cy="6.6" r="1.1" fill="currentColor" />
        </>
      )}
      {platform === "x" && (
        <path
          fill="currentColor"
          d="M18.9 2h3.3l-7.2 8.25L23.5 22h-6.65l-5.2-6.8L5.7 22H2.4l7.7-8.85L1.9 2h6.8l4.7 6.25L18.9 2Zm-1.16 18h1.83L7.73 3.89H5.77L17.74 20Z"
        />
      )}
    </svg>
  );
}

export default function SocialLinks({ className = "" }: { className?: string }) {
  return (
    <nav className={`social-links ${className}`} aria-label="ソーシャルリンク">
      {socialLinks.map((link) => (
        <a
          key={link.platform}
          className="social-icon-link"
          href={link.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={link.label}
          title={link.label}
        >
          <SocialIcon platform={link.platform} />
        </a>
      ))}
    </nav>
  );
}
