import { describe, expect, it } from 'vitest';
import { certifications, getExperience } from '../../src/lib/experience';

describe('experience copy', () => {
    it('omits employer names in Spanish and English', () => {
        for (const lang of ['es', 'en'] as const) {
            const text = JSON.stringify(getExperience(lang));
            expect(text).not.toMatch(/Grid Dynamics|Globant|Grupo Salinas|IPCom/);
            expect(getExperience(lang)[0]?.role).toBe('DevOps Engineer');
        }
    });

    it('lists the four resume roles and periods', () => {
        expect(getExperience('es')).toHaveLength(4);
        expect(getExperience('en')).toHaveLength(4);
        expect(getExperience('es')[0]?.period).toBe('2022 — hoy');
        expect(getExperience('en')[0]?.period).toBe('2022 — present');
        expect(getExperience('en')[2]?.role).toBe('Jr DevOps Engineer');
        expect(getExperience('en')[2]?.period).toBe('Aug 2021 — Feb 2022');
        expect(getExperience('en')[3]?.role).toBe(
            'Backend Developer / Middleware Engineer',
        );
        expect(getExperience('es')[3]?.period).toBe('may 2021 — ago 2021');
    });
});

describe('certifications', () => {
    it('lists the four credentials, including Professional Cloud DevOps Engineer', () => {
        expect(certifications).toHaveLength(4);
        expect(certifications.map((cert) => cert.name)).toEqual([
            'CNCF: Certified Kubernetes Administrator',
            'HashiCorp Certified: Terraform Associate',
            'Google Cloud: Associate Cloud Engineer',
            'Google Cloud: Professional Cloud DevOps Engineer',
        ]);
        expect(certifications[3]).toMatchObject({
            short: 'GCP',
            date: '2026-12-28',
        });
        expect(JSON.stringify(certifications)).not.toMatch(
            /credential.?id|verify|credly/i,
        );
    });
});
