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
        name: "prom",
        host: "prom.daryl.sh",
        href: "https://prom.daryl.sh",
        description: { es: "Prometheus · métricas", en: "Prometheus · metrics" },
    },
    {
        name: "uptime",
        host: "uptime.daryl.sh",
        href: "https://uptime.daryl.sh",
        description: { es: "Uptime", en: "Uptime" },
    },
    {
        name: "coolify",
        host: "coolify.daryl.sh",
        href: "https://coolify.daryl.sh",
        description: { es: "Coolify · PaaS", en: "Coolify · PaaS" },
    },
    {
        name: "gitea",
        host: "gitea.daryl.sh",
        href: "https://gitea.daryl.sh",
        description: { es: "Gitea · repos propios", en: "Gitea · self-hosted repos" },
    },
    {
        name: "chat",
        host: "chat.daryl.sh",
        href: "https://chat.daryl.sh",
        description: {
            es: "Open WebUI · chat con LLM local",
            en: "Open WebUI · local LLM chat",
        },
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
        name: "coffee-bot",
        host: "coffee-bot.daryl.sh",
        href: "https://coffee-bot.daryl.sh",
        description: { es: "Coffee bot · WhatsApp", en: "Coffee bot · WhatsApp" },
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
