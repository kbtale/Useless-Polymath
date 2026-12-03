export interface GuideLessonStep {
  id: string;
  sectionTitle: string;
  title: string;
  content: string;
  hasTable: boolean;
}

const stripBoundaryRules = (text: string): string => {
  return text
    .replace(/^(?:\s*(?:---|\*\*\*)\s*\n)+/g, '')
    .replace(/(?:\n\s*(?:---|\*\*\*)\s*)+$/g, '')
    .trim();
};

const containsMarkdownTable = (markdown: string): boolean => {
  return /^\|.+\|\s*$/m.test(markdown) && /^\|[\s:|-]+\|\s*$/m.test(markdown);
};

export const parseGuideIntoSteps = (markdown: string): GuideLessonStep[] => {
  const normalized = markdown.replace(/\r\n/g, '\n').trim();
  if (!normalized) return [];

  const h2Blocks = normalized.split(/(?=^##\s+)/m).filter((b) => b.trim().length > 0);
  const steps: GuideLessonStep[] = [];
  let stepCounter = 0;

  for (const block of h2Blocks) {
    const cleanedBlock = stripBoundaryRules(block);
    if (!cleanedBlock) continue;

    const firstNewline = cleanedBlock.indexOf('\n');
    const firstLine = firstNewline === -1 ? cleanedBlock : cleanedBlock.slice(0, firstNewline);
    const hasH2 = /^##\s+/.test(firstLine);
    const sectionTitle = hasH2 ? firstLine.replace(/^##\s+/, '').trim() : 'Overview';
    const body = hasH2
      ? stripBoundaryRules(firstNewline === -1 ? '' : cleanedBlock.slice(firstNewline + 1))
      : cleanedBlock;

    if (!body) continue;

    const h3Parts = body.split(/(?=^###\s+)/m).filter((p) => p.trim().length > 0);
    const hasH3 = h3Parts.some((p) => /^###\s+/.test(p.trim()));

    if (!hasH3) {
      stepCounter += 1;
      steps.push({
        id: `step-${stepCounter}`,
        sectionTitle,
        title: sectionTitle,
        content: body,
        hasTable: containsMarkdownTable(body),
      });
      continue;
    }

    let pendingIntro = '';
    for (const part of h3Parts) {
      const cleanedPart = stripBoundaryRules(part);
      if (!cleanedPart) continue;

      if (!/^###\s+/.test(cleanedPart)) {
        pendingIntro = cleanedPart;
        continue;
      }

      const partNewline = cleanedPart.indexOf('\n');
      const heading = (partNewline === -1 ? cleanedPart : cleanedPart.slice(0, partNewline))
        .replace(/^###\s+/, '')
        .trim();
      const partBody = stripBoundaryRules(
        partNewline === -1 ? '' : cleanedPart.slice(partNewline + 1),
      );
      const combinedContent = pendingIntro ? `${pendingIntro}\n\n${partBody}` : partBody;
      pendingIntro = '';

      if (!combinedContent.trim()) continue;
      stepCounter += 1;
      steps.push({
        id: `step-${stepCounter}`,
        sectionTitle,
        title: heading,
        content: combinedContent,
        hasTable: containsMarkdownTable(combinedContent),
      });
    }

    if (pendingIntro) {
      stepCounter += 1;
      steps.push({
        id: `step-${stepCounter}`,
        sectionTitle,
        title: sectionTitle,
        content: pendingIntro,
        hasTable: containsMarkdownTable(pendingIntro),
      });
    }
  }

  return steps;
};
