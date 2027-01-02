export type Lang = "es" | "en";

export interface ExperienceHighlight {
    title: string;
    body: string;
}

export interface SkillGroup {
    id: string;
    label: string;
    items: string[];
}

const highlights: Record<Lang, ExperienceHighlight[]> = {
    es: [
        {
            title: "Infraestructura multi-cloud",
            body: "Diseño, despliegue y aprovisionamiento de infraestructura en GCP, AWS y Azure, y de entornos Linux Debian, con Terraform, CloudFormation y Azure Resource Manager.",
        },
        {
            title: "Kubernetes en producción",
            body: "Arquitectura, operación y migración de clusters GKE, EKS y AKS, con ajuste de rendimiento, optimización y autoscaling de nodos y cargas con Karpenter y KEDA.",
        },
        {
            title: "CI/CD y GitOps",
            body: "Diseño y operación de pipelines y flujos GitOps con Jenkins, Bitbucket, Azure DevOps, GitLab CI, GitHub Actions y Spinnaker, incluidos releases y migraciones entre entornos.",
        },
        {
            title: "Observabilidad, secretos y calidad",
            body: "Pipelines de observabilidad con Datadog, Prometheus, Grafana y ELK; gestión de secretos con HashiCorp Vault; quality gates con SonarQube y Veracode.",
        },
        {
            title: "Redes, APIs y plataformas",
            body: "Servidores web, reverse proxies, service mesh e ingress con Nginx, Apache, Istio, API Gateway y Apigee. Gestión de un API manager con cientos de APIs en arquitectura híbrida AWS-GCP, y despliegue entre desarrollo, staging y producción.",
        },
        {
            title: "Automatización, datos e IA",
            body: "Artefactos con Maven, Gradle y Node; migraciones de esquema con Liquibase; pruebas de automatización; contratos de API y migración de SOAP a REST. Soluciones con LLMs, skills agénticos, RAG y bases vectoriales.",
        },
    ],
    en: [
        {
            title: "Multi-cloud infrastructure",
            body: "Design, deploy, and provision infrastructure on GCP, AWS, and Azure, plus Linux Debian environments, using Terraform, CloudFormation, and Azure Resource Manager.",
        },
        {
            title: "Production Kubernetes",
            body: "Architect, operate, and migrate GKE, EKS, and AKS clusters, including performance tuning, optimization, and node and workload autoscaling with Karpenter and KEDA.",
        },
        {
            title: "CI/CD and GitOps",
            body: "Design and run pipelines and GitOps workflows with Jenkins, Bitbucket, Azure DevOps, GitLab CI, GitHub Actions, and Spinnaker, including releases and migrations across environments.",
        },
        {
            title: "Observability, secrets, and quality",
            body: "Observability pipelines with Datadog, Prometheus, Grafana, and ELK; secrets management with HashiCorp Vault; quality gates with SonarQube and Veracode.",
        },
        {
            title: "Networking, APIs, and platforms",
            body: "Web servers, reverse proxies, service mesh, and ingress with Nginx, Apache, Istio, API Gateway, and Apigee. Operate an API manager with hundreds of APIs on a hybrid AWS-GCP architecture, and deploy across development, staging, and production.",
        },
        {
            title: "Automation, data, and AI",
            body: "Build artifacts with Maven, Gradle, and Node; run schema migrations with Liquibase; write automation tests; design API contracts and migrate SOAP services to REST. Build solutions with LLMs, custom agentic skills, RAG, and vector databases.",
        },
    ],
};

const skills: Record<Lang, SkillGroup[]> = {
    es: [
        {
            id: "cloud",
            label: "Cloud e infraestructura",
            items: [
                "AWS",
                "GCP",
                "Azure",
                "Linux (Debian/Ubuntu)",
                "Nginx",
                "Apache",
            ],
        },
        {
            id: "iac",
            label: "IaC y configuración",
            items: ["Terraform", "CloudFormation", "Puppet", "Ansible"],
        },
        {
            id: "containers",
            label: "Contenedores y orquestación",
            items: [
                "Kubernetes (GKE, EKS, AKS)",
                "Docker",
                "Docker Compose",
                "Karpenter",
                "KEDA",
                "Argo CD",
                "Istio",
            ],
        },
        {
            id: "cicd",
            label: "CI/CD, build y seguridad",
            items: [
                "Jenkins",
                "Bitbucket",
                "Azure DevOps",
                "GitLab CI",
                "GitHub Actions",
                "HashiCorp Vault",
                "Spinnaker",
                "Gradle",
                "Maven",
                "Liquibase",
                "JFrog Artifactory",
                "Nexus",
                "SonarQube",
                "Veracode",
            ],
        },
        {
            id: "observability",
            label: "Observabilidad",
            items: [
                "Datadog",
                "New Relic",
                "Prometheus",
                "Grafana",
                "ELK Stack",
            ],
        },
        {
            id: "ai",
            label: "IA y tecnologías emergentes",
            items: [
                "LLMs (Gemini, Claude)",
                "Skills agénticos",
                "Arquitectura RAG",
                "Bases vectoriales (ChromaDB)",
            ],
        },
        {
            id: "scripting",
            label: "Lenguajes y scripting",
            items: ["Python", "Bash", "Java", "Spring Boot"],
        },
        {
            id: "communication",
            label: "Idiomas",
            items: [
                "Español (nativo)",
                "Inglés (competencia profesional)",
            ],
        },
    ],
    en: [
        {
            id: "cloud",
            label: "Cloud and infrastructure",
            items: [
                "AWS",
                "GCP",
                "Azure",
                "Linux (Debian/Ubuntu)",
                "Nginx",
                "Apache",
            ],
        },
        {
            id: "iac",
            label: "IaC and configuration",
            items: ["Terraform", "CloudFormation", "Puppet", "Ansible"],
        },
        {
            id: "containers",
            label: "Containers and orchestration",
            items: [
                "Kubernetes (GKE, EKS, AKS)",
                "Docker",
                "Docker Compose",
                "Karpenter",
                "KEDA",
                "Argo CD",
                "Istio",
            ],
        },
        {
            id: "cicd",
            label: "CI/CD, build, and security",
            items: [
                "Jenkins",
                "Bitbucket",
                "Azure DevOps",
                "GitLab CI",
                "GitHub Actions",
                "HashiCorp Vault",
                "Spinnaker",
                "Gradle",
                "Maven",
                "Liquibase",
                "JFrog Artifactory",
                "Nexus",
                "SonarQube",
                "Veracode",
            ],
        },
        {
            id: "observability",
            label: "Observability",
            items: [
                "Datadog",
                "New Relic",
                "Prometheus",
                "Grafana",
                "ELK Stack",
            ],
        },
        {
            id: "ai",
            label: "AI and emerging tech",
            items: [
                "LLMs (Gemini, Claude)",
                "Custom agentic skills",
                "RAG architecture",
                "Vector DBs (ChromaDB)",
            ],
        },
        {
            id: "scripting",
            label: "Languages and scripting",
            items: ["Python", "Bash", "Java", "Spring Boot"],
        },
        {
            id: "communication",
            label: "Languages",
            items: [
                "Spanish (native)",
                "English (professional working proficiency)",
            ],
        },
    ],
};

export function getExperienceHighlights(lang: Lang): ExperienceHighlight[] {
    return highlights[lang];
}

export function getSkillGroups(lang: Lang): SkillGroup[] {
    return skills[lang];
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
