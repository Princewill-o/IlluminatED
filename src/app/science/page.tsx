import type { Metadata } from "next";

import { SubjectHome } from "@/components/learning/subject-page";

export const metadata: Metadata = { title: "IllumScience | Science homework for schools", description: "Weekly science recall and equation homework for Years 7 to 11 with worked videos, bookwork checks and teacher reports. Licensed to schools." };
export default function SciencePage() { return <SubjectHome product="science" />; }
export const dynamic = "force-dynamic";
