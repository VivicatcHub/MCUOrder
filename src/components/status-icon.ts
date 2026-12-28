import {
  Ban,
  CalendarCheck,
  CircleQuestionMark,
  Megaphone,
  type LucideIcon,
} from "lucide-react";
import type { ReleaseStatus } from "@/domain/entities/title";

export const STATUS_ICON: Record<ReleaseStatus, LucideIcon> = {
  planned: CalendarCheck,
  announced: Megaphone,
  abandoned: Ban,
  unknown: CircleQuestionMark,
};
