export type Lang = "es" | "en";

export interface ExperienceItem {
    role: string;
    period: string;
    summary: string;
    highlights: string[];
}

export function getExperience(lang: Lang): ExperienceItem[] {
    if (lang === "en") {
        return [
            {
                role: "DevOps Engineer",
                period: "2022 — present",
                summary:
                    "Cloud infrastructure on GCP, AWS, and Azure. Design, operations, and migration of Kubernetes clusters (EKS, AKS, GKE).",
                highlights: [
                    "Managed cloud infrastructure (GCP, AWS, and Azure).",
                    "Designed and operated Kubernetes clusters, including architecture and deployments.",
                    "Troubleshot Kubernetes clusters (EKS, AKS, and GKE).",
                    "Migrated Kubernetes clusters (on-premise to AKS, EKS to AKS, GKE to AKS, and similar paths).",
                    "Planned and developed CI/CD processes with Jenkins, Azure DevOps, and related tooling.",
                ],
            },
            {
                role: "DevOps Engineer",
                period: "Feb 2022 — Sep 2022",
                summary:
                    "Cloud architecture with Terraform and ARM. AKS and GKE deployments. Pipelines in Jenkins and Azure DevOps.",
                highlights: [
                    "Designed cloud architecture (Azure Resource Manager and Terraform).",
                    "Deployed cloud infrastructure (AKS and GKE).",
                    "Developed CI/CD pipelines in Jenkins and Azure DevOps.",
                ],
            },
            {
                role: "Jr DevOps Engineer",
                period: "Aug 2021 — Feb 2022",
                summary:
                    "Automation tests with Selenium, Maven and Node artifacts, Jenkins data-migration pipelines, and API deployments across environments.",
                highlights: [
                    "Developed automation tests with Selenium.",
                    "Built artifacts with Maven and Node.",
                    "Developed data migration pipelines in Jenkins.",
                    "Managed API deployments across development, staging, and production.",
                ],
            },
            {
                role: "Backend Developer / Middleware Engineer",
                period: "May 2021 — Aug 2021",
                summary:
                    "Backend services migrated from SOAP to REST, Java web applications deployed to application servers, and API contracts designed in Swagger.",
                highlights: [
                    "Updated backend services from SOAP to REST.",
                    "Deployed Java web applications to application servers.",
                    "Designed API contracts in Swagger.",
                ],
            },
        ];
    }

    return [
        {
            role: "DevOps Engineer",
            period: "2022 — hoy",
            summary:
                "Infraestructura en GCP, AWS y Azure. Diseño, operación y migración de clusters de Kubernetes (EKS, AKS, GKE).",
            highlights: [
                "Gestión de infraestructura cloud (GCP, AWS y Azure).",
                "Diseño y gestión de clusters de Kubernetes, arquitectura y despliegue.",
                "Solución de problemas en clusters de Kubernetes (EKS, AKS y GKE).",
                "Migración de clusters de Kubernetes (on-premise a AKS, EKS a AKS, GKE a AKS, etc.).",
                "Planificación y desarrollo de procesos CI/CD con Jenkins, Azure DevOps y herramientas relacionadas.",
            ],
        },
        {
            role: "DevOps Engineer",
            period: "feb 2022 — sep 2022",
            summary:
                "Arquitectura cloud con Terraform y ARM. Despliegue de AKS y GKE. Pipelines en Jenkins y Azure DevOps.",
            highlights: [
                "Diseño de arquitectura cloud (Azure Resource Manager y Terraform).",
                "Despliegue de infraestructura cloud (AKS y GKE).",
                "Desarrollo de pipelines CI/CD en Jenkins y Azure DevOps.",
            ],
        },
        {
            role: "Jr DevOps Engineer",
            period: "ago 2021 — feb 2022",
            summary:
                "Pruebas de automatización con Selenium, artefactos con Maven y Node, pipelines de migración de datos en Jenkins y despliegues de API entre entornos.",
            highlights: [
                "Desarrollo de pruebas de automatización con Selenium.",
                "Construcción de artefactos con Maven y Node.",
                "Desarrollo de pipelines de migración de datos en Jenkins.",
                "Gestión de despliegues de API en desarrollo, staging y producción.",
            ],
        },
        {
            role: "Backend Developer / Middleware Engineer",
            period: "may 2021 — ago 2021",
            summary:
                "Servicios backend migrados de SOAP a REST, aplicaciones web Java desplegadas en servidores de aplicaciones y contratos de API diseñados en Swagger.",
            highlights: [
                "Actualización de servicios backend de SOAP a REST.",
                "Despliegue de aplicaciones web Java en servidores de aplicaciones.",
                "Diseño de contratos de API en Swagger.",
            ],
        },
    ];
}

export interface Certification {
    short: string;
    name: string;
    date?: string;
    /** Public verification URL. Leave empty until Daryl provides one. */
    verifyUrl?: string;
}

export const certifications: Certification[] = [
    {
        short: "PCDOE",
        name: "Google Cloud Professional Cloud DevOps Engineer",
        date: "2026-12-28",
        verifyUrl: "",
    },
    {
        short: "ACE",
        name: "Google Cloud Associate Cloud Engineer",
        verifyUrl: "",
    },
    {
        short: "CKA",
        name: "CNCF: Certified Kubernetes Administrator",
        verifyUrl: "",
    },
    {
        short: "TF",
        name: "HashiCorp Certified: Terraform Associate",
        verifyUrl: "",
    },
];
