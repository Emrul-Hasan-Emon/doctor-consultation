import {
  CalendarCheck,
  CalendarClock,
  CalendarSync,
  FileText,
  Users,
  UsersRound,
} from "lucide-react";
import { getWords } from "@/apps/company/content";
import type { Lang } from "@/apps/company/content/language";

/** The system's six services, shown on the home and services pages. */
export function serviceList(lang: Lang) {
  const { home, services } = getWords(lang);
  const text = home.services;
  const points = services.system;
  return [
    { icon: CalendarClock, ...text.schedules, points: points.schedules },
    { icon: CalendarCheck, ...text.booking, points: points.booking },
    { icon: CalendarSync, ...text.rescheduling, points: points.rescheduling },
    { icon: UsersRound, ...text.patients, points: points.patients },
    { icon: FileText, ...text.prescriptions, points: points.prescriptions },
    { icon: Users, ...text.staff, points: points.staff },
  ];
}
