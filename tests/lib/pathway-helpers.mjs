/** Builds text that satisfies a project's checks: the first literal option of each pattern, padded to length. */
export function passingProject(project) {
  const words = project.checks.map((c) => c.pattern.replace(/^\(/, "").split("|")[0].replace(/[()\\]/g, ""));
  const filler = Array.from({ length: project.minWords + 5 }, (_, i) => `word${i}`);
  return [...words, ...filler].join(" ");
}
