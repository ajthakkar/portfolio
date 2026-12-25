import { FileText, Mail } from "lucide-react";
import { FaGithub, FaLinkedin } from "react-icons/fa6";

const icons = { Resume: FileText, LinkedIn: FaLinkedin, GitHub: FaGithub, Email: Mail };

/** The logo beside a profile link. Labels match `profile.links` in lib/content.ts. */
export function LinkIcon({ label, className = "h-4 w-4" }: { label: string; className?: string }) {
  const Icon = icons[label as keyof typeof icons];
  return Icon ? <Icon aria-hidden="true" className={`shrink-0 ${className}`} /> : null;
}
