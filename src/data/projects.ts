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
    description: "My personal portfolio, built with Astro, showcases my projects and experience as a software engineer. A GitHub Actions CI/CD workflow builds the site and deploys it to GitHub Pages on pushes to main.",
    image: "/projects/portfolio.png",
    stacks: ["astro", "typescript", "tailwindcss"],
    x: 49,
    y: 46,
    demoUrl: "https://rodrigojose.dev/",
    repositoryUrl: "https://github.com/orodrigojose/portfolio",
  },
  {
    id: "senjuhair",
    name: "Senjuhair",
    description: "Designed Senjuhair’s visual identity and built a landing page and a custom link hub. Visitors can explore the studio’s services and products and take a 360° tour of the space. The site recorded more than 334 visits in its first few hours after launch.",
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
    description: "Glucolog lets users log blood glucose readings through messaging bots and review weekly and monthly trends. It uses an event-driven architecture with Kafka connecting separate services for message intake, AI-assisted analysis, and record storage.",
    image: "/projects/glucolog.png",
    stacks: ["java", "nodejs", "typescript", "postgresql"],
    x: 70,
    y: 70,
    repositoryUrl: "https://github.com/orodrigojose/gluco",
    detailUrl: "https://lnkd.in/p/dNz_Xxin",
    detailLabel: "Read the LinkedIn post",
  },
];
