import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CoreSemaphoreFigure } from './CoreSemaphoreFigure';

describe('CoreSemaphoreFigure', () => {
  it('renders synced arm-and-hand groups rotated to leftAngle and rightAngle without dead rects', () => {
    const { container } = render(<CoreSemaphoreFigure leftAngle={225} rightAngle={45} />);
    const armGroups = container.querySelectorAll('g[data-arm]');
    expect(armGroups.length).toBe(2);
    expect(armGroups[0].getAttribute('style')).toContain('rotate(225deg)');
    expect(armGroups[1].getAttribute('style')).toContain('rotate(45deg)');
    expect(container.querySelectorAll('rect[opacity="0"]').length).toBe(0);
  });
});
