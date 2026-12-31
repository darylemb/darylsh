import { describe, expect, it } from 'vitest';
import { getExperience } from '../../src/lib/experience';

describe('experience copy', () => {
    it('omits employer names in Spanish and English', () => {
        for (const lang of ['es', 'en'] as const) {
            const text = JSON.stringify(getExperience(lang));
            expect(text).not.toMatch(/Grid Dynamics|Globant|Grupo Salinas|IPCom/);
            expect(getExperience(lang)[0]?.role).toBe('DevOps Engineer');
        }
    });

    it('uses employer-free periods', () => {
        expect(getExperience('es')[0]?.period).toBe('2022 — hoy');
        expect(getExperience('en')[0]?.period).toBe('2022 — present');
    });
});
