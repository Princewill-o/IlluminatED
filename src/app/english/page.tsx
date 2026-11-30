import type { Metadata } from "next";

import { SubjectHome } from "@/components/learning/subject-page";

export const metadata: Metadata = { title: "IllumEnglish | IllumReader and English homework for schools", description: "IllumReader for GCSE set texts with comprehension checks, plus weekly English homework for Years 7 to 11. Licensed to schools." };
export default function EnglishPage() { return <SubjectHome product="english" />; }
export const dynamic = "force-dynamic";
