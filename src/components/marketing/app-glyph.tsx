import Image from "next/image";
import {
  BookOpen,
  FileSpreadsheet,
  FileText,
  Film,
  KeyRound,
  Layers,
  Lock,
  Mail,
  Presentation,
  Shield,
} from "lucide-react";
import { cn } from "@/lib/utils";

const ASSET_ICONS: Record<string, { src: string; alt: string }> = {
  teams: { src: "/assets/icons/teams.svg", alt: "Microsoft Teams" },
  exchange: { src: "/assets/icons/exchange.svg", alt: "Exchange Online" },
  sharepoint: { src: "/assets/icons/sharepoint.svg", alt: "SharePoint" },
  onedrive: { src: "/assets/icons/onedrive.svg", alt: "OneDrive" },
  copilot: { src: "/assets/icons/copilot.svg", alt: "Microsoft Copilot" },
  defender: { src: "/assets/icons/defender.svg", alt: "Microsoft Defender" },
  intune: { src: "/assets/icons/intune.svg", alt: "Microsoft Intune" },
  "office-apps": { src: "/assets/icons/office-apps.svg", alt: "Microsoft 365 Apps" },
};

const APP_STYLES: Record<
  string,
  { bg: string; text: string; ring: string; Icon: React.ComponentType<{ className?: string }> }
> = {
  word: { bg: "bg-[#EBF3FC]", text: "text-[#185ABD]", ring: "border-[#C7DCF5]", Icon: FileText },
  excel: { bg: "bg-[#E9F5EE]", text: "text-[#107C41]", ring: "border-[#BFE3CE]", Icon: FileSpreadsheet },
  powerpoint: { bg: "bg-[#FCEEE9]", text: "text-[#C43E1C]", ring: "border-[#F5CFC2]", Icon: Presentation },
  outlook: { bg: "bg-[#E6F4FC]", text: "text-[#0078D4]", ring: "border-[#B9E0F7]", Icon: Mail },
  onenote: { bg: "bg-[#F3EBF8]", text: "text-[#7719AA]", ring: "border-[#DEC7EC]", Icon: BookOpen },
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
  const normalized = appKey.toLowerCase();
  const asset = ASSET_ICONS[normalized];

  if (asset) {
    const px = size === "sm" ? 20 : size === "lg" ? 28 : 24;
    return (
      <span
        className={cn(
          "inline-flex shrink-0 items-center justify-center rounded-lg border border-[#DCE4EE] bg-white",
          size === "sm" && "h-7 w-7",
          size === "md" && "h-9 w-9",
          size === "lg" && "h-10 w-10",
          className
        )}
      >
        <Image
          src={asset.src}
          alt={asset.alt}
          width={px}
          height={px}
          unoptimized
          className={cn(
            "object-contain",
            size === "sm" && "h-5 w-5",
            size === "md" && "h-6 w-6",
            size === "lg" && "h-7 w-7"
          )}
        />
      </span>
    );
  }

  const cfg = APP_STYLES[normalized] ?? {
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
