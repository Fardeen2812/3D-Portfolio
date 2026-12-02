//

export interface WorkListItem {
  name: string
  meta?: string
  tags?: string[]
  link?: string
  slug?: string
}

export interface WorkGroup {
  heading: string
  items: string[]
}

export interface WorkSection {
  id: string
  no: string
  title: string
  tagline: string
  items?: WorkListItem[]
  groups?: WorkGroup[]
  awards?: string[]
  footer?: string
}

export interface WorksLang {
  title: string
  closeLabel: string
  openLabel: string
  hint: string
  awardsLabel: string
  visitLabel: string
  detailPlaceholder: string
  phImageLabel: string
  phButtonLabel: string
  countLabel: (n: number) => string
  sections: WorkSection[]
}

const EN_WORKS: WorksLang = {
  title: 'Works',
  closeLabel: 'Back',
  openLabel: 'Explore',
  hint: 'Keep scrolling',
  awardsLabel: 'Highlights',
  visitLabel: 'Visit link',
  detailPlaceholder: 'Project details coming soon',
  phImageLabel: 'Architecture / Preview',
  phButtonLabel: 'View repo',
  countLabel: (n) => `${n} items`,
  sections: [
    {
      id: 'ad',
      no: '01',
      title: 'Projects',
      tagline: 'AWS · Kubernetes · GitOps',
      items: [
        {
          name: 'High-Performance 3-Tier Application on AWS EKS',
          meta: 'NGINX · Flask · HPA · AWS EBS',
          tags: ['Helm', 'ArgoCD', 'EKS'],
          link: 'https://github.com/Fardeen2812/k8s-3tier-app',
          slug: 'eks-3tier-app',
        },
        {
          name: 'Weather Hub Microservices Platform',
          meta: '40% lower latency',
          tags: ['Terraform', 'Jenkins', 'CloudWatch'],
          link: 'https://github.com/Fardeen2812/WeatherHub-',
          slug: 'weather-hub',
        },
      ],
      awards: ['GitOps', 'Auto-Scaling', 'IaC'],
    },
    {
      id: 'maker',
      no: '02',
      title: 'Cloud & IaC',
      tagline: 'AWS · Azure · Terraform',
      items: [
        {
          name: 'AWS & Azure Architecture',
          meta: 'EC2 · S3 · RDS · Lambda · VPC · ECS · SQS/SNS',
          tags: ['CloudFront', 'API Gateway'],
          slug: 'cloud-architecture',
        },
        {
          name: 'Infrastructure as Code',
          meta: '40% less manual effort',
          tags: ['Terraform', 'AWS CloudFormation'],
          slug: 'iac-automation',
        },
        {
          name: 'CI/CD & Orchestration',
          meta: 'Automated delivery',
          tags: ['Jenkins', 'ArgoCD', 'Docker', 'EKS', 'Helm'],
          slug: 'cicd-orchestration',
        },
      ],
      footer: 'Automation: Python · Bash · Groovy · Ansible · GitHub Actions · Azure DevOps',
    },
    {
      id: 'product',
      no: '03',
      title: 'Observability & SRE',
      tagline: '30% MTTR reduction · 99.9% SLA',
      items: [
        {
          name: 'Monitoring & Alerting Suites',
          meta: 'Prometheus · Grafana · CloudWatch · Nagios',
          slug: 'monitoring-suites',
        },
        {
          name: 'AIOps & Incident Correlation',
          meta: '50% less alert noise',
          tags: ['Dynatrace', 'ServiceNow', 'RCA'],
          slug: 'aiops-incident',
        },
        {
          name: 'Security & Resiliency',
          meta: 'IAM · Secrets Manager · DR Planning',
          slug: 'security-resiliency',
        },
      ],
    },
    {
      id: 'graphics',
      no: '04',
      title: 'Certifications',
      tagline: 'AWS · Microsoft Azure · KodeKloud',
      items: [
        {
          name: 'AWS Certified Solutions Architect – Associate',
          meta: 'Amazon Web Services',
          link: 'https://aws.amazon.com/certification/certified-solutions-architect-associate/',
          slug: 'aws-saa',
        },
        {
          name: 'Microsoft Certified: Azure Fundamentals',
          meta: 'Microsoft',
          link: 'https://learn.microsoft.com/en-us/credentials/certifications/azure-fundamentals/',
          slug: 'azure-fundamentals',
        },
        {
          name: 'DevOps Engineer Certification',
          meta: 'KodeKloud',
          link: 'https://kodekloud.com/',
          slug: 'kodekloud-devops',
        },
      ],
    },
  ],
}

export const WORKS: WorksLang = EN_WORKS

// Section cover images (full-height left cover on each horizontal gallery card)
export const SECTION_COVERS: Record<string, string> = {
  ad: `${import.meta.env.BASE_URL}works/covers/ad.jpg`,
  maker: `${import.meta.env.BASE_URL}works/covers/maker.jpg`,
  product: `${import.meta.env.BASE_URL}works/covers/product.jpg`,
  graphics: `${import.meta.env.BASE_URL}works/covers/graphics.jpg`,
}

// Count total works in a section (items or groups sum) for index hover display
export function sectionCount(section: WorkSection): number {
  if (section.items) return section.items.length
  if (section.groups) return section.groups.reduce((n, g) => n + g.items.length, 0)
  return 0
}
