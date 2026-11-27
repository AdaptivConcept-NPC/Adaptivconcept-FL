import { Octokit } from "octokit";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUTPUT_FILE = path.join(__dirname, "../src/data/github-stats.json");

// Define high-level skills we want to track
const SKILL_CONFIG = [
  {
    name: "React (Front-end)",
    id: "react",
    color: "#61DAFB",
    keywords: ["react", "vite", "next", "tsx", "jsx", "tailwind", "portfolio", "medimix", "waveshooter", "onefit", "lantern", "prism", "codex"],
    languages: ["TypeScript", "JavaScript"],
    heuristics: {
      filename: "package.json",
      content: "react",
    },
  },
  {
    name: "Vanilla PHP",
    id: "php",
    color: "#777BB4",
    keywords: ["php", "vms", "homewire", "hwire", "happy_events"],
    languages: ["PHP"],
    heuristics: {
      language: "PHP",
    },
  },
  {
    name: "Python Automation",
    id: "python",
    color: "#3776AB",
    keywords: ["python", "django", "fastapi", "pyswiss", "ollama", "sentiment", "schema"],
    languages: ["Python"],
    heuristics: {
      language: "Python",
    },
  },
  {
    name: "Power BI Analytics",
    id: "power-bi",
    color: "#F2C811",
    keywords: ["power-bi", "powerbi", "pbix", "bi", "analytics", "dashboard"],
    heuristics: {
      extension: ".pbix",
    },
  },
  {
    name: "MySQL / SQL Server",
    id: "sql",
    color: "#4479A1",
    keywords: ["sql", "mysql", "mssql", "postgres", "database", "db-to-html"],
    heuristics: {
      query: "mysql sql-server database.sql",
    },
  },
  {
    name: "Laravel Framework",
    id: "laravel",
    color: "#FF2D20",
    keywords: ["laravel", "surgical"],
    heuristics: {
      filename: "composer.json",
      content: "laravel/framework",
    },
  },
  {
    name: "Microsoft Azure",
    id: "azure",
    color: "#0078D4",
    keywords: ["azure", "cloud", "docker", "terraform"],
    heuristics: {
      query: "azure-pipelines terraform cloud-config",
      extension: ".tf",
    },
  },
];

async function syncGithubStats() {
  const GITHUB_TOKEN = process.env.GH_STATS_TOKEN;
  const octokit = new Octokit(GITHUB_TOKEN ? { auth: GITHUB_TOKEN } : {});
  const username = "iarxii";
  const orgName = "AdaptivConcept-NPC";

  try {
    console.log(`Fetching public data for user: ${username} and org: ${orgName}...`);

    const userRepos = await octokit.paginate(octokit.rest.repos.listForUser, {
      username,
      per_page: 100,
      type: "all",
    });

    let orgRepos = [];
    try {
      orgRepos = await octokit.paginate(octokit.rest.repos.listForOrg, {
        org: orgName,
        per_page: 100,
        type: "public",
      });
    } catch (orgErr) {
      console.warn("Could not fetch org repos:", orgErr.message);
    }

    // Deduplicate by full_name
    const repoMap = new Map();
    for (const r of [...userRepos, ...orgRepos]) {
      repoMap.set(r.full_name, r);
    }
    const repos = Array.from(repoMap.values());

    const stats = {
      lastUpdated: new Date().toISOString(),
      overview: {
        total: repos.length,
        source: repos.filter((r) => !r.fork).length,
        forks: repos.filter((r) => r.fork).length,
      },
      skills: {},
    };

    SKILL_CONFIG.forEach((s) => {
      stats.skills[s.id] = {
        name: s.name,
        color: s.color,
        repoCount: 0,
        forkCount: 0,
        repos: [],
      };
    });

    console.log(`Analyzing ${repos.length} repositories...`);

    for (const repo of repos) {
      const haystack = `${repo.name} ${repo.description || ""} ${(repo.topics || []).join(" ")}`.toLowerCase();

      for (const skill of SKILL_CONFIG) {
        let isMatch = false;

        if (skill.heuristics.language && repo.language === skill.heuristics.language) {
          isMatch = true;
        }
        if (skill.languages && skill.languages.includes(repo.language)) {
          isMatch = true;
        }
        if (skill.keywords && skill.keywords.some((kw) => haystack.includes(kw))) {
          isMatch = true;
        }

        if (isMatch && !stats.skills[skill.id].repos.includes(repo.name)) {
          stats.skills[skill.id].repoCount++;
          if (repo.fork) stats.skills[skill.id].forkCount++;
          stats.skills[skill.id].repos.push(repo.name);
        }
      }
    }

    if (GITHUB_TOKEN) {
      console.log("Refining framework detection via Search API...");
      for (const skill of SKILL_CONFIG) {
        if (skill.heuristics.filename || skill.heuristics.query) {
          let searchQuery = `user:${username}`;
          if (skill.heuristics.filename) searchQuery += ` filename:${skill.heuristics.filename}`;
          if (skill.heuristics.content) searchQuery += ` ${skill.heuristics.content}`;
          if (skill.heuristics.query) searchQuery += ` ${skill.heuristics.query}`;
          if (skill.heuristics.extension) {
            searchQuery += ` extension:${skill.heuristics.extension.replace(".", "")}`;
          }

          try {
            const searchRes = await octokit.rest.search.code({ q: searchQuery });
            const matchingRepos = [...new Set(searchRes.data.items.map((item) => item.repository.full_name))];
            matchingRepos.forEach((repoFullName) => {
              const repoName = repoFullName.split("/")[1];
              const originalRepo = repos.find((r) => r.name === repoName);
              if (originalRepo && !stats.skills[skill.id].repos.includes(repoName)) {
                stats.skills[skill.id].repoCount++;
                if (originalRepo.fork) stats.skills[skill.id].forkCount++;
                stats.skills[skill.id].repos.push(repoName);
              }
            });
            await new Promise((r) => setTimeout(r, 2000));
          } catch (searchErr) {
            console.warn(`Search failed for ${skill.name}:`, searchErr.message);
          }
        }
      }
    }

    await fs.mkdir(path.dirname(OUTPUT_FILE), { recursive: true });
    await fs.writeFile(OUTPUT_FILE, JSON.stringify(stats, null, 2));

    console.log(`Success! Stats written to ${OUTPUT_FILE}`);
  } catch (err) {
    console.error("Critical error during sync:", err);
    process.exit(1);
  }
}

syncGithubStats();
