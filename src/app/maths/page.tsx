import type { Metadata } from "next";

import { SubjectHome } from "@/components/learning/subject-page";

export const metadata: Metadata = { title: "IllumMaths | Personalised maths homework for schools", description: "Weekly personalised maths homework for Years 7 to 11 with bookwork checks, a worked video on every question and teacher reports. Licensed to schools." };
export default function MathsPage() { return <SubjectHome product="maths" />; }
export const dynamic = "force-dynamic";
