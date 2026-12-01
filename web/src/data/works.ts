// 作品集数据（双语）。5 大板块 → 点击展开作品详情。
// 纯数据驱动：增删板块 / 作品只改本文件，Works.jsx 仅负责渲染。
//
// 板块字段：
//   id        唯一标识（用于 framer layoutId 共享元素动画）
//   no        编号 '01'…'05'
//   title     板块标题
//   tagline   索引行右侧一句话
//   items[]   扁平作品列表：{ name, meta?, tags?, link? }
//             点击 item 弹出全屏详情，可补充可选媒体/文案字段：
//             { image?, video?, year?, desc? }（缺省时媒体用占位、简介回退 meta/标签）
//   groups[]  分组作品（与 items 二选一）：{ heading, items: string[] }
//   awards[]  奖项 chip（可选）
//   footer    底部技术/备注一行（可选）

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
          slug: 'eks-3tier-app',
        },
        {
          name: 'Weather Hub Microservices Platform',
          meta: '40% lower latency',
          tags: ['Terraform', 'Jenkins', 'CloudWatch'],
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
          slug: 'aws-saa',
        },
        {
          name: 'Microsoft Certified: Azure Fundamentals',
          meta: 'Microsoft',
          slug: 'azure-fundamentals',
        },
        {
          name: 'DevOps Engineer Certification',
          meta: 'KodeKloud',
          slug: 'kodekloud-devops',
        },
      ],
    },
  ],
}

export const WORKS: Record<'zh' | 'en', WorksLang> = {
  zh: EN_WORKS,
  en: EN_WORKS,
}

// 板块配图（横向画廊每张卡片左侧的整高封面）。放到 public/works/covers/ 下。
// 缺图时左栏用大编号渐变占位，放入图片后自动点亮。
export const SECTION_COVERS: Record<string, string> = {
  ad: `${import.meta.env.BASE_URL}works/covers/ad.jpg`,
  maker: `${import.meta.env.BASE_URL}works/covers/maker.jpg`,
  product: `${import.meta.env.BASE_URL}works/covers/product.jpg`,
  graphics: `${import.meta.env.BASE_URL}works/covers/graphics.jpg`,
}

// 统计一个板块的作品数（items 或 groups 求和），用于索引行 hover 显示
export function sectionCount(section: WorkSection): number {
  if (section.items) return section.items.length
  if (section.groups) return section.groups.reduce((n, g) => n + g.items.length, 0)
  return 0
}
