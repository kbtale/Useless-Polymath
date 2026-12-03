import { describe, expect, it } from 'vitest';
import { parseGuideIntoSteps } from './guideParser';

describe('parseGuideIntoSteps', () => {
  it('splits H2 sections and H3 subsections into ordered interactive steps', () => {
    const sample = `## The Concept
Intro explanation here.

---

## How to Calculate
Let's solve July 20, 1969.

### Step 1: Century Anchor
1900s is Wednesday (3).

### Step 2: Year Anchor
Count by 12s.

---

## Reference Table
| Input | Output |
| :--- | :--- |
| A | 1 |`;

    const steps = parseGuideIntoSteps(sample);
    expect(steps.length).toBe(4);
    expect(steps[0].title).toBe('The Concept');
    expect(steps[0].hasTable).toBe(false);
    expect(steps[1].title).toBe('Step 1: Century Anchor');
    expect(steps[1].sectionTitle).toBe('How to Calculate');
    expect(steps[1].content).toContain("Let's solve July 20, 1969.");
    expect(steps[2].title).toBe('Step 2: Year Anchor');
    expect(steps[3].title).toBe('Reference Table');
    expect(steps[3].hasTable).toBe(true);
  });

  it('returns an empty array for empty content', () => {
    expect(parseGuideIntoSteps('   ')).toEqual([]);
  });
});
