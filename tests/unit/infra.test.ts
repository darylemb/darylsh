import { describe, expect, it } from 'vitest';
import { infraRepos, infraServices } from '../../src/lib/infra';

const REMOVED = ['chat', 'prom', 'uptime', 'coolify', 'llm', 'coffee-bot'];

describe('homelab services', () => {
    it('lists only the remaining protected daryl.sh services', () => {
        const names = infraServices.map((service) => service.name);
        expect(names).toEqual(['argo', 'grafana', 'gitea', 'code', 'actual']);
        for (const name of REMOVED) {
            expect(names).not.toContain(name);
        }
        for (const service of infraServices) {
            expect(service.href).toBe(`https://${service.name}.daryl.sh`);
        }
        expect(JSON.stringify(infraServices)).not.toMatch(
            /coffee-bot|Coffee bot|coolify|uptime|prom\.daryl|chat\.daryl|llm\.daryl/i,
        );
    });

    it('points at the public infrastructure repositories', () => {
        expect(infraRepos.cloudflare).toBe('https://github.com/darylemb/cloudflare');
        expect(infraRepos.oci).toBe('https://github.com/darylemb/infra-oci-dmxyz');
    });
});
