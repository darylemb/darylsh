import { describe, expect, it } from 'vitest';
import { getBuildInfo } from '../../src/lib/build-info';

describe('getBuildInfo', () => {
    it('prefers Cloudflare Pages commit and branch env vars', () => {
        const info = getBuildInfo({
            CF_PAGES_COMMIT_SHA: 'abcdef1234567890',
            CF_PAGES_BRANCH: 'main',
        });
        expect(info.sha).toBe('abcdef1234567890');
        expect(info.shortSha).toBe('abcdef1');
        expect(info.branch).toBe('main');
        expect(info.commitUrl).toBe(
            'https://github.com/darylemb/darylsh/commit/abcdef1234567890',
        );
        expect(info.workflowUrl).toContain('/actions/workflows/ci-cd.yml');
    });
});
