export interface InfraService {
    name: string;
    host: string;
    href: string;
    description: { es: string; en: string };
}

export const infraRepos = {
    cloudflare: "https://github.com/darylemb/cloudflare",
    oci: "https://github.com/darylemb/infra-oci-dmxyz",
} as const;

export const infraServices: InfraService[] = [
    {
        name: "argo",
        host: "argo.daryl.sh",
        href: "https://argo.daryl.sh",
        description: { es: "Argo CD · GitOps", en: "Argo CD · GitOps" },
    },
    {
        name: "grafana",
        host: "grafana.daryl.sh",
        href: "https://grafana.daryl.sh",
        description: { es: "Grafana · dashboards", en: "Grafana · dashboards" },
    },
    {
        name: "gitea",
        host: "gitea.daryl.sh",
        href: "https://gitea.daryl.sh",
        description: { es: "Gitea · repos propios", en: "Gitea · self-hosted repos" },
    },
    {
        name: "code",
        host: "code.daryl.sh",
        href: "https://code.daryl.sh",
        description: {
            es: "code-server · VS Code en el navegador",
            en: "code-server · VS Code in the browser",
        },
    },
    {
        name: "actual",
        host: "actual.daryl.sh",
        href: "https://actual.daryl.sh",
        description: {
            es: "Actual Budget · finanzas",
            en: "Actual Budget · finances",
        },
    },
];
