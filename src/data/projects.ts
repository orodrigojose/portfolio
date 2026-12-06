export interface Project {
  id: string;
  name: string;
  description: string;
  image: string;
  stacks: string[];
  x: number;
  y: number;
  demoUrl?: string;
  repositoryUrl?: string;
  detailUrl?: string;
  detailLabel?: string;
}

export const projects: Project[] = [
  {
    id: "portfolio",
    name: "Portfolio",
    description: "My personal portfolio showcasing my projects, programming journey, and personality.",
    image: "/projects/portfolio.png",
    stacks: ["astro", "typescript", "tailwindcss"],
    x: 49,
    y: 46,
    demoUrl: "https://rodrigojose.dev/",
  },
  {
    id: "senjuhair",
    name: "Senjuhair",
    description: "Developed the visual identity and landing page to enhance lead generation and professional presentation.",
    image: "/projects/senju.png",
    stacks: ["astro", "typescript", "tailwindcss"],
    x: 26,
    y: 28,
    demoUrl: "https://senjuhair.vercel.app/",
  },
  {
    id: "whatscall",
    name: "Whatscall",
    description: "Software for WhatsApp lead prospection and bulk messaging, reaching and surpassing the milestone of R$ 200,000 in monthly revenue.",
    image: "/projects/whatscall.jpeg",
    stacks: ["javascript", "expressjs", "tailwindcss", "nodejs"],
    x: 74,
    y: 30,
    detailUrl: "https://www.linkedin.com/feed/update/urn:li:activity:7396741206937939968/?updateEntityUrn=urn%3Ali%3Afs_updateV2%3A%28urn%3Ali%3Aactivity%3A7396741206937939968%2CFEED_DETAIL%2CEMPTY%2CDEFAULT%2Cfalse%29",
    detailLabel: "Read the project case",
  },
  {
    id: "glucolog",
    name: "Glucolog",
    description: "A microservices architecture for recording glucose data through messaging bots. Kafka coordinates events between webhook, AI analysis, and registration services, enabling weekly and monthly insights.",
    image: "/projects/glucolog.png",
    stacks: ["java", "nodejs", "typescript", "postgresql"],
    x: 70,
    y: 70,
    repositoryUrl: "https://github.com/orodrigojose/gluco",
  },
];
