import {
  BookOpen,
  Cloud,
  FileSpreadsheet,
  FileText,
  Film,
  FolderGit2,
  KeyRound,
  Layers,
  Mail,
  Presentation,
  Server,
  Shield,
  Smartphone,
  Users,
  Lock,
} from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Clean, original geometric productivity capability badges inspired by modern
 * cloud workspace palettes. Does NOT copy official Microsoft trademark artwork.
 */
const APP_STYLES: Record<
  string,
  { bg: string; text: string; ring: string; Icon: React.ComponentType<{ className?: string }> }
> = {
  word: { bg: "bg-[#EBF3FC]", text: "text-[#185ABD]", ring: "border-[#C7DCF5]", Icon: FileText },
  excel: { bg: "bg-[#E9F5EE]", text: "text-[#107C41]", ring: "border-[#BFE3CE]", Icon: FileSpreadsheet },
  powerpoint: { bg: "bg-[#FCEEE9]", text: "text-[#C43E1C]", ring: "border-[#F5CFC2]", Icon: Presentation },
  outlook: { bg: "bg-[#E6F4FC]", text: "text-[#0078D4]", ring: "border-[#B9E0F7]", Icon: Mail },
  teams: { bg: "bg-[#EEEEFC]", text: "text-[#4B53BC]", ring: "border-[#D1D3F5]", Icon: Users },
  onedrive: { bg: "bg-[#E6F2FB]", text: "text-[#0364B8]", ring: "border-[#BCDCF5]", Icon: Cloud },
  sharepoint: { bg: "bg-[#E6F5F5]", text: "text-[#038387]", ring: "border-[#BCE3E4]", Icon: FolderGit2 },
  exchange: { bg: "bg-[#E6F3FA]", text: "text-[#0063B1]", ring: "border-[#B8DBF0]", Icon: Server },
  onenote: { bg: "bg-[#F3EBF8]", text: "text-[#7719AA]", ring: "border-[#DEC7EC]", Icon: BookOpen },
  defender: { bg: "bg-[#E8EEF6]", text: "text-[#0B1F3A]", ring: "border-[#C3D2E5]", Icon: Shield },
  intune: { bg: "bg-[#E9F1FA]", text: "text-[#0F5FA8]", ring: "border-[#C4DAF2]", Icon: Smartphone },
  entra: { bg: "bg-[#EAF4FD]", text: "text-[#0072C6]", ring: "border-[#C0DFF8]", Icon: KeyRound },
  purview: { bg: "bg-[#EDF2F7]", text: "text-[#1E3A5F]", ring: "border-[#CBD6E2]", Icon: Lock },
  loop: { bg: "bg-[#EEF0FB]", text: "text-[#4346B5]", ring: "border-[#CFD4F4]", Icon: Layers },
  clipchamp: { bg: "bg-[#F1ECFA]", text: "text-[#5B32A8]", ring: "border-[#D8CBF2]", Icon: Film },
  familysafety: { bg: "bg-[#E7F6F2]", text: "text-[#0F766E]", ring: "border-[#BBE5DA]", Icon: Shield },
};

export function AppGlyph({
  appKey,
  size = "md",
  className,
}: {
  appKey: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const cfg = APP_STYLES[appKey.toLowerCase()] ?? {
    bg: "bg-[#EFF6FC]",
    text: "text-[#0078D4]",
    ring: "border-[#C7E0F4]",
    Icon: Layers,
  };
  const Icon = cfg.Icon;

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-lg border",
        cfg.bg,
        cfg.text,
        cfg.ring,
        size === "sm" && "h-7 w-7",
        size === "md" && "h-9 w-9",
        size === "lg" && "h-10 w-10",
        className
      )}
    >
      <Icon
        className={cn(
          size === "sm" && "h-3.5 w-3.5",
          size === "md" && "h-4 w-4",
          size === "lg" && "h-5 w-5"
        )}
      />
    </span>
  );
}
