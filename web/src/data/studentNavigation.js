import {
  LayoutGrid,
  Search,
  FileText,
  BriefcaseBusiness,
  UserRound,
} from "lucide-react";
import { applicationCounts } from "./studentStats";

export const studentNavigation = [
  {
    label: "Dashboard",
    path: "dashboard",
    icon: LayoutGrid,
  },
  {
    label: "Explore internships",
    path: "internships",
    icon: Search,
  },
  {
    label: "My applications",
    path: "applications",
    icon: FileText,
    badge: applicationCounts.active,
    },
  {
    label: "Internship workspace",
    path: "workspace",
    icon: BriefcaseBusiness,
  },
  {
    label: "My profile",
    path: "profile",
    icon: UserRound,
  },
];