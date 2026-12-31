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
                ],
            },
            {
                role: "DevOps Engineer",
                period: "Feb — Sep 2022",
                summary:
                    "Cloud architecture with Terraform and ARM. AKS and GKE deployments. Pipelines in Jenkins and Azure DevOps.",
                highlights: [
                    "Designed cloud architecture (Azure Resource Manager and Terraform).",
                    "Deployed cloud infrastructure (AKS and GKE).",
                    "Developed CI/CD pipelines in Jenkins and Azure DevOps.",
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
            ],
        },
        {
            role: "DevOps Engineer",
            period: "feb — sep 2022",
            summary:
                "Arquitectura cloud con Terraform y ARM. Despliegue de AKS y GKE. Pipelines en Jenkins y Azure DevOps.",
            highlights: [
                "Diseño de arquitectura cloud (Azure Resource Manager y Terraform).",
                "Despliegue de infraestructura cloud (AKS y GKE).",
                "Desarrollo de pipelines CI/CD en Jenkins y Azure DevOps.",
            ],
        },
    ];
}

export interface Certification {
    short: string;
    name: string;
    date?: string;
}

export const certifications: Certification[] = [
    {
        short: "CKA",
        name: "CNCF: Certified Kubernetes Administrator",
    },
    {
        short: "TF",
        name: "HashiCorp Certified: Terraform Associate",
    },
    {
        short: "GCP",
        name: "Google Cloud: Associate Cloud Engineer",
    },
    {
        short: "GCP",
        name: "Google Cloud: Professional Cloud DevOps Engineer",
        date: "2026-12-28",
    },
];
