import { describe, expect, it } from 'vitest';
import {
    certifications,
    getExperienceHighlights,
    getSkillGroups,
} from '../../src/lib/experience';

const EMPLOYERS = /Grid Dynamics|Globant|Grupo Salinas|IPCom/;
const PERIODS =
    /\b(?:19|20)\d{2}\b|\b(?:hoy|present|jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?|ene(?:ro)?|feb(?:rero)?|mar(?:zo)?|abr(?:il)?|may(?:o)?|jun(?:io)?|jul(?:io)?|ago(?:sto)?|sep(?:t(?:iembre)?)?|oct(?:ubre)?|nov(?:iembre)?|dic(?:iembre)?)\b/i;

describe('experience copy', () => {
    it('omits employer names, dates, and periods in Spanish and English', () => {
        for (const lang of ['es', 'en'] as const) {
            const text = JSON.stringify({
                highlights: getExperienceHighlights(lang),
                skills: getSkillGroups(lang),
            });
            expect(text).not.toMatch(EMPLOYERS);
            expect(text).not.toMatch(PERIODS);
        }
    });

    it('lists six experience highlights and grouped skills', () => {
        expect(getExperienceHighlights('es')).toHaveLength(6);
        expect(getExperienceHighlights('en')).toHaveLength(6);
        expect(getExperienceHighlights('es')[0]?.title).toBe(
            'Infraestructura multi-cloud',
        );
        expect(getExperienceHighlights('en')[0]?.title).toBe(
            'Multi-cloud infrastructure',
        );
        expect(getSkillGroups('es').map((group) => group.id)).toEqual([
            'cloud',
            'iac',
            'containers',
            'cicd',
            'observability',
            'ai',
            'scripting',
            'communication',
        ]);
        expect(getSkillGroups('en').flatMap((group) => group.items)).toEqual(
            expect.arrayContaining([
                'Kubernetes (GKE, EKS, AKS)',
                'Terraform',
                'Karpenter',
                'Argo CD',
                'Prometheus',
            ]),
        );
    });
});

describe('certifications', () => {
    it('lists the four credentials, including Professional Cloud DevOps Engineer', () => {
        expect(certifications).toHaveLength(4);
        expect(certifications.map((cert) => cert.name)).toEqual([
            'Google Cloud Professional Cloud DevOps Engineer',
            'Google Cloud Associate Cloud Engineer',
            'CNCF: Certified Kubernetes Administrator',
            'HashiCorp Certified: Terraform Associate',
        ]);
        expect(certifications.map((cert) => cert.short)).toEqual([
            'PCDOE',
            'ACE',
            'CKA',
            'TF',
        ]);
        expect(certifications[0]).toMatchObject({
            short: 'PCDOE',
            date: '2026-12-28',
            verifyUrl: '',
        });
        expect(certifications.every((cert) => !cert.verifyUrl)).toBe(true);
        expect(JSON.stringify(certifications)).not.toMatch(
            /credential.?id|credly|https?:\/\//i,
        );
    });
});
