type RevealProps = {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  as?: "div" | "section" | "article";
};

export default function Reveal({ children, className = "", as: Tag = "div" }: RevealProps) {
  return <Tag className={className}>{children}</Tag>;
}
