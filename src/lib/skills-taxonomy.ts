import type { Skill, SkillCategory } from "./analysis-types";

/**
 * Canonical skill dictionary. Each entry maps a canonical skill name to
 * a category and a list of surface aliases used for normalization
 * (e.g. "ML" -> "Machine Learning").
 */
type Entry = { name: string; category: SkillCategory; aliases?: string[] };

export const SKILL_DICTIONARY: Entry[] = [
  // Programming
  { name: "Python", category: "Programming", aliases: ["python3"] },
  { name: "JavaScript", category: "Programming", aliases: ["js", "ecmascript"] },
  { name: "TypeScript", category: "Programming", aliases: ["ts"] },
  { name: "Java", category: "Programming" },
  { name: "C++", category: "Programming", aliases: ["cpp", "c plus plus"] },
  { name: "C", category: "Programming" },
  { name: "C#", category: "Programming", aliases: ["csharp", "c sharp"] },
  { name: "Go", category: "Programming", aliases: ["golang"] },
  { name: "Rust", category: "Programming" },
  { name: "Ruby", category: "Programming" },
  { name: "PHP", category: "Programming" },
  { name: "Kotlin", category: "Programming" },
  { name: "Swift", category: "Programming" },
  { name: "Scala", category: "Programming" },
  { name: "R", category: "Programming" },
  { name: "MATLAB", category: "Programming" },
  { name: "Bash", category: "Programming", aliases: ["shell scripting", "shell"] },

  // Frontend
  { name: "React", category: "Frontend", aliases: ["react.js", "reactjs"] },
  { name: "Next.js", category: "Frontend", aliases: ["nextjs"] },
  { name: "Vue", category: "Frontend", aliases: ["vue.js", "vuejs"] },
  { name: "Angular", category: "Frontend", aliases: ["angularjs"] },
  { name: "Svelte", category: "Frontend" },
  { name: "HTML", category: "Frontend", aliases: ["html5"] },
  { name: "CSS", category: "Frontend", aliases: ["css3"] },
  { name: "Tailwind CSS", category: "Frontend", aliases: ["tailwind", "tailwindcss"] },
  { name: "Redux", category: "Frontend" },
  { name: "React Native", category: "Frontend" },
  { name: "Flutter", category: "Frontend" },

  // Backend
  { name: "Node.js", category: "Backend", aliases: ["nodejs", "node"] },
  { name: "Express", category: "Backend", aliases: ["express.js", "expressjs"] },
  { name: "Django", category: "Backend" },
  { name: "Flask", category: "Backend" },
  { name: "FastAPI", category: "Backend", aliases: ["fast api"] },
  { name: "Spring Boot", category: "Backend", aliases: ["spring"] },
  { name: "GraphQL", category: "Backend" },
  { name: "REST APIs", category: "Backend", aliases: ["rest", "restful", "rest api"] },
  { name: "Microservices", category: "Backend" },
  { name: "gRPC", category: "Backend" },
  { name: ".NET", category: "Backend", aliases: ["dotnet", "asp.net"] },

  // Database
  { name: "SQL", category: "Database" },
  { name: "PostgreSQL", category: "Database", aliases: ["postgres"] },
  { name: "MySQL", category: "Database" },
  { name: "MongoDB", category: "Database", aliases: ["mongo"] },
  { name: "Redis", category: "Database" },
  { name: "SQLite", category: "Database" },
  { name: "Elasticsearch", category: "Database", aliases: ["elastic search"] },
  { name: "DynamoDB", category: "Database" },
  { name: "Snowflake", category: "Database" },
  { name: "Cassandra", category: "Database" },

  // Cloud
  { name: "AWS", category: "Cloud", aliases: ["amazon web services"] },
  { name: "Azure", category: "Cloud", aliases: ["microsoft azure"] },
  { name: "GCP", category: "Cloud", aliases: ["google cloud", "google cloud platform"] },
  { name: "EC2", category: "Cloud" },
  { name: "S3", category: "Cloud" },
  { name: "Lambda", category: "Cloud", aliases: ["aws lambda"] },
  { name: "IAM", category: "Cloud" },
  { name: "Cloudflare", category: "Cloud" },
  { name: "Vercel", category: "Cloud" },

  // AI/ML
  { name: "Machine Learning", category: "AI/ML", aliases: ["ml"] },
  { name: "Deep Learning", category: "AI/ML", aliases: ["dl", "neural networks"] },
  { name: "TensorFlow", category: "AI/ML", aliases: ["tf"] },
  { name: "PyTorch", category: "AI/ML", aliases: ["torch"] },
  { name: "Keras", category: "AI/ML" },
  { name: "scikit-learn", category: "AI/ML", aliases: ["sklearn", "scikit learn"] },
  { name: "NLP", category: "AI/ML", aliases: ["natural language processing"] },
  { name: "Computer Vision", category: "AI/ML", aliases: ["cv", "opencv"] },
  { name: "LLMs", category: "AI/ML", aliases: ["llm", "large language models", "gpt"] },
  { name: "Hugging Face", category: "AI/ML", aliases: ["huggingface", "transformers"] },
  { name: "LangChain", category: "AI/ML" },
  { name: "MLOps", category: "AI/ML" },
  { name: "Reinforcement Learning", category: "AI/ML", aliases: ["rl"] },

  // Data Science
  { name: "Pandas", category: "Data Science" },
  { name: "NumPy", category: "Data Science", aliases: ["numpy"] },
  { name: "Data Analysis", category: "Data Science", aliases: ["data analytics"] },
  { name: "Data Visualization", category: "Data Science", aliases: ["dataviz"] },
  { name: "Statistics", category: "Data Science", aliases: ["statistical analysis"] },
  { name: "Tableau", category: "Data Science" },
  { name: "Power BI", category: "Data Science", aliases: ["powerbi"] },
  { name: "Spark", category: "Data Science", aliases: ["apache spark", "pyspark"] },
  { name: "Airflow", category: "Data Science", aliases: ["apache airflow"] },
  { name: "ETL", category: "Data Science" },

  // DevOps
  { name: "Docker", category: "DevOps" },
  { name: "Kubernetes", category: "DevOps", aliases: ["k8s"] },
  { name: "CI/CD", category: "DevOps", aliases: ["ci cd", "continuous integration"] },
  { name: "Jenkins", category: "DevOps" },
  { name: "Terraform", category: "DevOps" },
  { name: "GitHub Actions", category: "DevOps" },
  { name: "Ansible", category: "DevOps" },
  { name: "Linux", category: "DevOps", aliases: ["unix"] },
  { name: "Nginx", category: "DevOps" },
  { name: "Monitoring", category: "DevOps", aliases: ["prometheus", "grafana"] },

  // Tools
  { name: "Git", category: "Tools" },
  { name: "GitHub", category: "Tools" },
  { name: "Jira", category: "Tools" },
  { name: "Figma", category: "Tools" },
  { name: "Postman", category: "Tools" },
  { name: "Agile", category: "Tools", aliases: ["scrum", "kanban"] },
  { name: "Testing", category: "Tools", aliases: ["unit testing", "pytest", "jest"] },

  // Soft skills
  { name: "Communication", category: "Soft Skills" },
  { name: "Leadership", category: "Soft Skills" },
  { name: "Teamwork", category: "Soft Skills", aliases: ["collaboration"] },
  { name: "Problem Solving", category: "Soft Skills", aliases: ["problem-solving"] },
  { name: "Mentoring", category: "Soft Skills" },
  { name: "Project Management", category: "Soft Skills" },
  { name: "Time Management", category: "Soft Skills" },
];

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const MATCHERS = SKILL_DICTIONARY.map((entry) => {
  const surfaces = [entry.name, ...(entry.aliases ?? [])];
  const patterns = surfaces.map((surface) => {
    const body = escapeRe(surface.toLowerCase());
    // word-ish boundaries that tolerate +, #, . in skill names
    return new RegExp(`(^|[^a-z0-9+#.])${body}($|[^a-z0-9+#.])`, "i");
  });
  return { entry, patterns };
});

export function extractSkills(text: string): Skill[] {
  const haystack = ` ${text.toLowerCase().replace(/\s+/g, " ")} `;
  const found: Skill[] = [];
  for (const { entry, patterns } of MATCHERS) {
    if (patterns.some((p) => p.test(haystack))) {
      found.push({ name: entry.name, category: entry.category });
    }
  }
  return found;
}

export const RELATED: Record<string, string[]> = {
  TensorFlow: ["PyTorch", "Keras"],
  PyTorch: ["TensorFlow", "Keras"],
  PostgreSQL: ["SQL", "MySQL"],
  MySQL: ["SQL", "PostgreSQL"],
  AWS: ["Azure", "GCP"],
  GCP: ["AWS", "Azure"],
  Azure: ["AWS", "GCP"],
  React: ["Next.js"],
  "Machine Learning": ["Deep Learning"],
};

export const LEARNING_PATHS: Record<string, string[]> = {
  AWS: ["AWS Cloud Practitioner fundamentals", "EC2 & networking basics", "S3 storage", "IAM & security", "Deploy a real project to AWS"],
  Docker: ["Containers vs VMs", "Write a Dockerfile", "Docker Compose", "Image optimization", "Containerize one of your projects"],
  Kubernetes: ["Pods & deployments", "Services & ingress", "ConfigMaps & secrets", "Helm basics", "Deploy an app to a managed cluster"],
  PyTorch: ["Tensors & autograd", "Build an MLP", "CNN/Transformer training loop", "Datasets & DataLoaders", "Reproduce a small paper result"],
  TensorFlow: ["Tensors & Keras API", "Model training loop", "tf.data pipelines", "Model saving/serving", "Deploy a model endpoint"],
  SQL: ["SELECT/JOIN fundamentals", "Aggregations & grouping", "Window functions", "Indexes & query plans", "Solve 50 SQL exercises"],
  GraphQL: ["Schemas & types", "Queries & mutations", "Resolvers", "Caching", "Build a small GraphQL API"],
  Terraform: ["HCL basics", "Providers & resources", "State management", "Modules", "Provision a small stack"],
  "CI/CD": ["Pipeline concepts", "GitHub Actions workflows", "Automated tests in CI", "Build artifacts", "Auto-deploy a project"],
};

export function learningPathFor(skill: string): string[] {
  return (
    LEARNING_PATHS[skill] ?? [
      `Learn the fundamentals of ${skill}`,
      `Follow a hands-on ${skill} tutorial`,
      `Use ${skill} in a small project`,
      `Add the ${skill} project to your resume`,
    ]
  );
}
