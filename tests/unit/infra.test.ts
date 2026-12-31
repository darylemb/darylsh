import { describe, expect, it } from 'vitest';
import { infraRepos, infraServices } from '../../src/lib/infra';

describe('homelab services', () => {
    it('lists the protected daryl.sh services and skips llm', () => {
        const names = infraServices.map((service) => service.name);
        expect(names).toEqual([
            'argo',
            'grafana',
            'prom',
            'uptime',
            'coolify',
            'gitea',
            'chat',
            'code',
            'coffee-bot',
            'actual',
        ]);
        expect(names).not.toContain('llm');
        for (const service of infraServices) {
            expect(service.href).toBe(`https://${service.name}.daryl.sh`);
        }
    });

    it('points at the public infrastructure repositories', () => {
        expect(infraRepos.cloudflare).toBe('https://github.com/darylemb/cloudflare');
        expect(infraRepos.oci).toBe('https://github.com/darylemb/infra-oci-dmxyz');
    });
});
