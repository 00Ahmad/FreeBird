/**
 * The MCP library: a catalog of well-known MCP servers a person can add in one click from Plugins → MCP servers.
 * Each entry's `paste` is exactly what the Add box accepts, so the existing parser fills the form and asks only for
 * the secrets named in `needs`. Nothing here is installed or run until the person confirms in that form.
 */
export type McpLibraryCategory =
  | "dev" | "data" | "files" | "web" | "productivity" | "comms" | "cloud" | "ai" | "design" | "finance" | "media";

export interface McpLibraryEntry {
  id: string;
  name: string;
  description: string;
  category: McpLibraryCategory;
  /** What the Add box takes: a URL, an `npx`/`uvx`/`docker` line or a `claude mcp add` command. */
  paste: string;
  /** Names of the keys or values the person has to supply (shown as a hint). */
  needs?: readonly string[];
  homepage: string;
}

export const MCP_LIBRARY_CATEGORIES: ReadonlyArray<{ id: McpLibraryCategory; label: string }> = [
  { id: "dev", label: "Developer" },
  { id: "data", label: "Databases" },
  { id: "files", label: "Files" },
  { id: "web", label: "Web and search" },
  { id: "productivity", label: "Productivity" },
  { id: "comms", label: "Communication" },
  { id: "cloud", label: "Cloud and ops" },
  { id: "ai", label: "AI and memory" },
  { id: "design", label: "Design" },
  { id: "finance", label: "Payments" },
  { id: "media", label: "Media" },
];

const npx = (name: string, pkg: string, env: readonly string[] = [], extra = ""): string =>
  `claude mcp add ${name} ${env.map((key) => `-e ${key}=YOUR_${key} `).join("")}-- npx -y ${pkg}${extra ? ` ${extra}` : ""}`;
const uvx = (name: string, pkg: string, env: readonly string[] = []): string =>
  `claude mcp add ${name} ${env.map((key) => `-e ${key}=YOUR_${key} `).join("")}-- uvx ${pkg}`;
const http = (name: string, url: string): string => `claude mcp add --transport http ${name} ${url}`;

export const MCP_LIBRARY: readonly McpLibraryEntry[] = [
  // Developer
  { id: "github", name: "GitHub", category: "dev", description: "Repos, issues, pull requests, code search and Actions.", paste: http("github", "https://api.githubcopilot.com/mcp/"), homepage: "https://github.com/github/github-mcp-server" },
  { id: "gitlab", name: "GitLab", category: "dev", description: "Projects, merge requests, issues and pipelines.", paste: npx("gitlab", "@modelcontextprotocol/server-gitlab", ["GITLAB_PERSONAL_ACCESS_TOKEN"]), needs: ["GITLAB_PERSONAL_ACCESS_TOKEN"], homepage: "https://github.com/modelcontextprotocol/servers" },
  { id: "git", name: "Git", category: "dev", description: "Read, search and manipulate local Git repositories.", paste: uvx("git", "mcp-server-git"), homepage: "https://github.com/modelcontextprotocol/servers/tree/main/src/git" },
  { id: "sentry", name: "Sentry", category: "dev", description: "Look up errors, issues and releases.", paste: http("sentry", "https://mcp.sentry.dev/mcp"), homepage: "https://docs.sentry.io/product/sentry-mcp/" },
  { id: "linear", name: "Linear", category: "dev", description: "Issues, projects and cycles.", paste: http("linear", "https://mcp.linear.app/mcp"), homepage: "https://linear.app/docs/mcp" },
  { id: "jira", name: "Atlassian (Jira and Confluence)", category: "dev", description: "Jira issues and Confluence pages.", paste: http("atlassian", "https://mcp.atlassian.com/v1/mcp"), homepage: "https://www.atlassian.com/platform/remote-mcp-server" },
  { id: "context7", name: "Context7", category: "dev", description: "Up-to-date library documentation for coding.", paste: http("context7", "https://mcp.context7.com/mcp"), homepage: "https://github.com/upstash/context7" },
  { id: "playwright", name: "Playwright", category: "dev", description: "Drive a real browser to test and automate pages.", paste: npx("playwright", "@playwright/mcp@latest"), homepage: "https://github.com/microsoft/playwright-mcp" },
  { id: "puppeteer", name: "Puppeteer", category: "dev", description: "Browser automation and screenshots.", paste: npx("puppeteer", "@modelcontextprotocol/server-puppeteer"), homepage: "https://github.com/modelcontextprotocol/servers" },
  { id: "chrome-devtools", name: "Chrome DevTools", category: "dev", description: "Debug and profile pages in Chrome.", paste: npx("chrome-devtools", "chrome-devtools-mcp@latest"), homepage: "https://github.com/ChromeDevTools/chrome-devtools-mcp" },
  { id: "docker", name: "Docker", category: "dev", description: "Manage containers, images and compose stacks.", paste: uvx("docker", "mcp-server-docker"), homepage: "https://github.com/ckreiling/mcp-server-docker" },
  { id: "kubernetes", name: "Kubernetes", category: "dev", description: "Inspect and manage clusters.", paste: npx("kubernetes", "mcp-server-kubernetes"), homepage: "https://github.com/Flux159/mcp-server-kubernetes" },
  { id: "everything", name: "Everything (test server)", category: "dev", description: "A reference server with sample tools, for trying MCP.", paste: npx("everything", "@modelcontextprotocol/server-everything"), homepage: "https://github.com/modelcontextprotocol/servers" },
  { id: "sequential-thinking", name: "Sequential Thinking", category: "dev", description: "Step-by-step reasoning scratchpad for hard problems.", paste: npx("sequential-thinking", "@modelcontextprotocol/server-sequential-thinking"), homepage: "https://github.com/modelcontextprotocol/servers" },
  { id: "semgrep", name: "Semgrep", category: "dev", description: "Scan code for security bugs.", paste: uvx("semgrep", "semgrep-mcp"), homepage: "https://github.com/semgrep/mcp" },
  { id: "huggingface", name: "Hugging Face", category: "dev", description: "Search models, datasets and Spaces.", paste: http("huggingface", "https://huggingface.co/mcp"), homepage: "https://huggingface.co/settings/mcp" },
  // Databases
  { id: "postgres", name: "PostgreSQL", category: "data", description: "Read-only SQL queries and schema inspection.", paste: npx("postgres", "@modelcontextprotocol/server-postgres", [], "YOUR_POSTGRES_URL"), needs: ["POSTGRES_URL"], homepage: "https://github.com/modelcontextprotocol/servers" },
  { id: "sqlite", name: "SQLite", category: "data", description: "Query and analyse a local SQLite file.", paste: uvx("sqlite", "mcp-server-sqlite --db-path YOUR_DB_PATH"), needs: ["DB_PATH"], homepage: "https://github.com/modelcontextprotocol/servers" },
  { id: "mysql", name: "MySQL", category: "data", description: "Query MySQL databases.", paste: uvx("mysql", "mysql_mcp_server", ["MYSQL_HOST", "MYSQL_USER", "MYSQL_PASSWORD", "MYSQL_DATABASE"]), needs: ["MYSQL_HOST", "MYSQL_USER", "MYSQL_PASSWORD", "MYSQL_DATABASE"], homepage: "https://github.com/designcomputer/mysql_mcp_server" },
  { id: "mongodb", name: "MongoDB", category: "data", description: "Query collections and manage Atlas.", paste: npx("mongodb", "mongodb-mcp-server", ["MDB_MCP_CONNECTION_STRING"]), needs: ["MDB_MCP_CONNECTION_STRING"], homepage: "https://github.com/mongodb-js/mongodb-mcp-server" },
  { id: "redis", name: "Redis", category: "data", description: "Read and write Redis keys.", paste: uvx("redis", "redis-mcp-server"), homepage: "https://github.com/redis/mcp-redis" },
  { id: "supabase", name: "Supabase", category: "data", description: "Projects, tables, SQL and edge functions.", paste: http("supabase", "https://mcp.supabase.com/mcp"), homepage: "https://supabase.com/docs/guides/getting-started/mcp" },
  { id: "neon", name: "Neon", category: "data", description: "Serverless Postgres branches and queries.", paste: http("neon", "https://mcp.neon.tech/mcp"), homepage: "https://neon.tech/docs/ai/neon-mcp-server" },
  { id: "duckdb", name: "DuckDB", category: "data", description: "Analytical SQL on local files.", paste: uvx("duckdb", "mcp-server-motherduck --db-path :memory:"), homepage: "https://github.com/motherduckdb/mcp-server-motherduck" },
  { id: "bigquery", name: "BigQuery", category: "data", description: "Run queries against Google BigQuery.", paste: uvx("bigquery", "mcp-server-bigquery --project YOUR_PROJECT --location US"), needs: ["PROJECT"], homepage: "https://github.com/LucasHild/mcp-server-bigquery" },
  { id: "qdrant", name: "Qdrant", category: "data", description: "Vector search memory.", paste: uvx("qdrant", "mcp-server-qdrant", ["QDRANT_URL", "COLLECTION_NAME"]), needs: ["QDRANT_URL", "COLLECTION_NAME"], homepage: "https://github.com/qdrant/mcp-server-qdrant" },
  // Files
  { id: "filesystem", name: "Filesystem", category: "files", description: "Read and write files in folders you allow.", paste: npx("filesystem", "@modelcontextprotocol/server-filesystem", [], "YOUR_FOLDER"), needs: ["FOLDER"], homepage: "https://github.com/modelcontextprotocol/servers" },
  { id: "google-drive", name: "Google Drive", category: "files", description: "Search and read Drive files.", paste: npx("gdrive", "@modelcontextprotocol/server-gdrive"), homepage: "https://github.com/modelcontextprotocol/servers" },
  { id: "markitdown", name: "MarkItDown", category: "files", description: "Convert PDF, Word, Excel and more to Markdown.", paste: uvx("markitdown", "markitdown-mcp"), homepage: "https://github.com/microsoft/markitdown" },
  // Web
  { id: "fetch", name: "Fetch", category: "web", description: "Download a web page and turn it into text.", paste: uvx("fetch", "mcp-server-fetch"), homepage: "https://github.com/modelcontextprotocol/servers" },
  { id: "brave-search", name: "Brave Search", category: "web", description: "Web and local search.", paste: npx("brave-search", "@modelcontextprotocol/server-brave-search", ["BRAVE_API_KEY"]), needs: ["BRAVE_API_KEY"], homepage: "https://github.com/modelcontextprotocol/servers" },
  { id: "tavily", name: "Tavily", category: "web", description: "Search and extract for research.", paste: http("tavily", "https://mcp.tavily.com/mcp"), homepage: "https://docs.tavily.com" },
  { id: "exa", name: "Exa", category: "web", description: "Neural web search.", paste: http("exa", "https://mcp.exa.ai/mcp"), homepage: "https://docs.exa.ai" },
  { id: "firecrawl", name: "Firecrawl", category: "web", description: "Crawl and scrape sites into clean text.", paste: npx("firecrawl", "firecrawl-mcp", ["FIRECRAWL_API_KEY"]), needs: ["FIRECRAWL_API_KEY"], homepage: "https://github.com/mendableai/firecrawl-mcp-server" },
  { id: "apify", name: "Apify", category: "web", description: "Thousands of ready-made scrapers.", paste: http("apify", "https://mcp.apify.com"), homepage: "https://docs.apify.com/platform/integrations/mcp" },
  { id: "browserbase", name: "Browserbase", category: "web", description: "Cloud browsers for agents.", paste: npx("browserbase", "@browserbasehq/mcp-server-browserbase", ["BROWSERBASE_API_KEY", "BROWSERBASE_PROJECT_ID"]), needs: ["BROWSERBASE_API_KEY", "BROWSERBASE_PROJECT_ID"], homepage: "https://github.com/browserbase/mcp-server-browserbase" },
  { id: "wikipedia", name: "Wikipedia", category: "web", description: "Look up articles.", paste: uvx("wikipedia", "wikipedia-mcp"), homepage: "https://github.com/Rudra-ravi/wikipedia-mcp" },
  { id: "youtube-transcript", name: "YouTube transcripts", category: "web", description: "Read the transcript of a video.", paste: npx("youtube-transcript", "@kimtaeyoon83/mcp-server-youtube-transcript"), homepage: "https://github.com/kimtaeyoon83/mcp-server-youtube-transcript" },
  // Productivity
  { id: "notion", name: "Notion", category: "productivity", description: "Search and edit pages and databases.", paste: http("notion", "https://mcp.notion.com/mcp"), homepage: "https://developers.notion.com/docs/mcp" },
  { id: "asana", name: "Asana", category: "productivity", description: "Tasks and projects.", paste: http("asana", "https://mcp.asana.com/sse"), homepage: "https://developers.asana.com/docs/using-asanas-mcp-server" },
  { id: "monday", name: "monday.com", category: "productivity", description: "Boards, items and updates.", paste: http("monday", "https://mcp.monday.com/mcp"), homepage: "https://developer.monday.com/apps/docs/mondaycom-mcp-integration" },
  { id: "airtable", name: "Airtable", category: "productivity", description: "Bases and records.", paste: npx("airtable", "airtable-mcp-server", ["AIRTABLE_API_KEY"]), needs: ["AIRTABLE_API_KEY"], homepage: "https://github.com/domdomegg/airtable-mcp-server" },
  { id: "todoist", name: "Todoist", category: "productivity", description: "Tasks and projects.", paste: http("todoist", "https://ai.todoist.net/mcp"), homepage: "https://developer.todoist.com" },
  { id: "trello", name: "Trello", category: "productivity", description: "Boards, lists and cards.", paste: npx("trello", "@delorenj/mcp-server-trello", ["TRELLO_API_KEY", "TRELLO_TOKEN"]), needs: ["TRELLO_API_KEY", "TRELLO_TOKEN"], homepage: "https://github.com/delorenj/mcp-server-trello" },
  { id: "obsidian", name: "Obsidian", category: "productivity", description: "Read and write notes in a vault.", paste: npx("obsidian", "obsidian-mcp", [], "YOUR_VAULT_PATH"), needs: ["VAULT_PATH"], homepage: "https://github.com/StevenStavrakis/obsidian-mcp" },
  { id: "zapier", name: "Zapier", category: "productivity", description: "Reach thousands of apps through Zaps.", paste: http("zapier", "https://mcp.zapier.com/api/mcp/mcp"), homepage: "https://zapier.com/mcp" },
  { id: "time", name: "Time", category: "productivity", description: "Current time and time-zone conversion.", paste: uvx("time", "mcp-server-time"), homepage: "https://github.com/modelcontextprotocol/servers" },
  // Communication
  { id: "slack", name: "Slack", category: "comms", description: "Read channels, search and post messages.", paste: npx("slack", "@modelcontextprotocol/server-slack", ["SLACK_BOT_TOKEN", "SLACK_TEAM_ID"]), needs: ["SLACK_BOT_TOKEN", "SLACK_TEAM_ID"], homepage: "https://github.com/modelcontextprotocol/servers" },
  { id: "discord", name: "Discord", category: "comms", description: "Read and send messages in servers.", paste: npx("discord", "mcp-discord", ["DISCORD_TOKEN"]), needs: ["DISCORD_TOKEN"], homepage: "https://github.com/v-3/discordmcp" },
  { id: "telegram", name: "Telegram", category: "comms", description: "Read chats and send messages.", paste: uvx("telegram", "chigwell-telegram-mcp", ["TELEGRAM_API_ID", "TELEGRAM_API_HASH"]), needs: ["TELEGRAM_API_ID", "TELEGRAM_API_HASH"], homepage: "https://github.com/chigwell/telegram-mcp" },
  { id: "gmail", name: "Gmail", category: "comms", description: "Search, read and draft email.", paste: npx("gmail", "@gongrzhe/server-gmail-autoauth-mcp"), homepage: "https://github.com/GongRzhe/Gmail-MCP-Server" },
  { id: "twilio", name: "Twilio", category: "comms", description: "SMS, voice and messaging.", paste: npx("twilio", "@twilio-alpha/mcp", ["TWILIO_ACCOUNT_SID", "TWILIO_API_KEY", "TWILIO_API_SECRET"]), needs: ["TWILIO_ACCOUNT_SID", "TWILIO_API_KEY", "TWILIO_API_SECRET"], homepage: "https://github.com/twilio-labs/mcp" },
  { id: "resend", name: "Resend", category: "comms", description: "Send email through Resend.", paste: npx("resend", "resend-mcp", ["RESEND_API_KEY"]), needs: ["RESEND_API_KEY"], homepage: "https://github.com/resend/mcp-send-email" },
  { id: "intercom", name: "Intercom", category: "comms", description: "Conversations and contacts.", paste: http("intercom", "https://mcp.intercom.com/mcp"), homepage: "https://developers.intercom.com" },
  // Cloud and ops
  { id: "cloudflare", name: "Cloudflare", category: "cloud", description: "Workers, KV, R2 and DNS.", paste: http("cloudflare", "https://bindings.mcp.cloudflare.com/mcp"), homepage: "https://github.com/cloudflare/mcp-server-cloudflare" },
  { id: "vercel", name: "Vercel", category: "cloud", description: "Projects, deployments and logs.", paste: http("vercel", "https://mcp.vercel.com"), homepage: "https://vercel.com/docs/mcp" },
  { id: "netlify", name: "Netlify", category: "cloud", description: "Sites and deploys.", paste: npx("netlify", "@netlify/mcp"), homepage: "https://github.com/netlify/netlify-mcp" },
  { id: "aws-docs", name: "AWS Documentation", category: "cloud", description: "Search AWS docs.", paste: uvx("aws-docs", "awslabs.aws-documentation-mcp-server@latest"), homepage: "https://github.com/awslabs/mcp" },
  { id: "azure", name: "Azure", category: "cloud", description: "Manage Azure resources.", paste: npx("azure", "@azure/mcp@latest", [], "server start"), homepage: "https://github.com/Azure/azure-mcp" },
  { id: "terraform", name: "Terraform", category: "cloud", description: "Registry lookups and workspaces.", paste: "claude mcp add terraform -- docker run -i --rm hashicorp/terraform-mcp-server", homepage: "https://github.com/hashicorp/terraform-mcp-server" },
  { id: "pagerduty", name: "PagerDuty", category: "cloud", description: "Incidents and on-call.", paste: uvx("pagerduty", "pagerduty-mcp", ["PAGERDUTY_USER_API_KEY"]), needs: ["PAGERDUTY_USER_API_KEY"], homepage: "https://github.com/PagerDuty/pagerduty-mcp-server" },
  { id: "datadog", name: "Datadog", category: "cloud", description: "Metrics, logs and monitors.", paste: http("datadog", "https://mcp.datadoghq.com/api/unstable/mcp-server/mcp"), homepage: "https://docs.datadoghq.com/bits_ai/mcp_server/" },
  { id: "grafana", name: "Grafana", category: "cloud", description: "Dashboards and queries.", paste: uvx("grafana", "mcp-grafana", ["GRAFANA_URL", "GRAFANA_API_KEY"]), needs: ["GRAFANA_URL", "GRAFANA_API_KEY"], homepage: "https://github.com/grafana/mcp-grafana" },
  // AI and memory
  { id: "memory", name: "Memory (knowledge graph)", category: "ai", description: "Long-term memory as a knowledge graph.", paste: npx("memory", "@modelcontextprotocol/server-memory"), homepage: "https://github.com/modelcontextprotocol/servers" },
  { id: "mem0", name: "Mem0", category: "ai", description: "Persistent memory across sessions.", paste: uvx("mem0", "mem0-mcp-server", ["MEM0_API_KEY"]), needs: ["MEM0_API_KEY"], homepage: "https://github.com/mem0ai/mem0-mcp" },
  { id: "perplexity", name: "Perplexity", category: "ai", description: "Answers with sources.", paste: npx("perplexity", "@perplexity-ai/mcp-server", ["PERPLEXITY_API_KEY"]), needs: ["PERPLEXITY_API_KEY"], homepage: "https://github.com/perplexityai/modelcontextprotocol" },
  { id: "elevenlabs", name: "ElevenLabs", category: "ai", description: "Text to speech and voices.", paste: uvx("elevenlabs", "elevenlabs-mcp", ["ELEVENLABS_API_KEY"]), needs: ["ELEVENLABS_API_KEY"], homepage: "https://github.com/elevenlabs/elevenlabs-mcp" },
  { id: "replicate", name: "Replicate", category: "ai", description: "Run open models.", paste: npx("replicate", "replicate-mcp", ["REPLICATE_API_TOKEN"]), needs: ["REPLICATE_API_TOKEN"], homepage: "https://github.com/replicate/replicate-mcp" },
  // Design
  { id: "figma", name: "Figma", category: "design", description: "Read designs and generate code from them.", paste: http("figma", "https://mcp.figma.com/mcp"), homepage: "https://help.figma.com/hc/en-us/articles/32132100833559" },
  { id: "canva", name: "Canva", category: "design", description: "Create and edit designs.", paste: http("canva", "https://mcp.canva.com/mcp"), homepage: "https://www.canva.dev/docs/connect/canva-mcp-server-setup/" },
  { id: "webflow", name: "Webflow", category: "design", description: "Sites, CMS and pages.", paste: http("webflow", "https://mcp.webflow.com/sse"), homepage: "https://developers.webflow.com/mcp" },
  { id: "shopify", name: "Shopify Dev", category: "design", description: "Shopify docs and GraphQL schema.", paste: npx("shopify", "@shopify/dev-mcp@latest"), homepage: "https://shopify.dev/docs/apps/build/devmcp" },
  // Payments
  { id: "stripe", name: "Stripe", category: "finance", description: "Customers, payments, invoices and docs.", paste: http("stripe", "https://mcp.stripe.com"), homepage: "https://docs.stripe.com/mcp" },
  { id: "paypal", name: "PayPal", category: "finance", description: "Invoices, orders and payments.", paste: http("paypal", "https://mcp.paypal.com/mcp"), homepage: "https://developer.paypal.com/tools/mcp-server/" },
  { id: "square", name: "Square", category: "finance", description: "Payments, catalog and orders.", paste: http("square", "https://mcp.squareup.com/sse"), homepage: "https://developer.squareup.com/docs/mcp" },
  { id: "plaid", name: "Plaid", category: "finance", description: "Bank data and diagnostics.", paste: http("plaid", "https://api.dashboard.plaid.com/mcp/sse"), homepage: "https://plaid.com/docs/resources/mcp/" },
  { id: "hubspot", name: "HubSpot", category: "finance", description: "CRM contacts, deals and companies.", paste: http("hubspot", "https://mcp.hubspot.com/anthropic"), homepage: "https://developers.hubspot.com/mcp" },
  { id: "salesforce", name: "Salesforce", category: "finance", description: "CRM records and SOQL.", paste: npx("salesforce", "@tsmztech/mcp-server-salesforce", ["SALESFORCE_USERNAME", "SALESFORCE_PASSWORD"]), needs: ["SALESFORCE_USERNAME", "SALESFORCE_PASSWORD"], homepage: "https://github.com/tsmztech/mcp-server-salesforce" },
  // Media
  { id: "blender", name: "Blender", category: "media", description: "Drive Blender scenes with Python.", paste: uvx("blender", "blender-mcp"), homepage: "https://github.com/ahujasid/blender-mcp" },
  { id: "ffmpeg", name: "FFmpeg", category: "media", description: "Convert and edit audio and video.", paste: npx("ffmpeg", "@bitscorp/mcp-ffmpeg"), homepage: "https://github.com/bitscorp-mcp/mcp-ffmpeg" },
  { id: "spotify", name: "Spotify", category: "media", description: "Search and control playback.", paste: npx("spotify", "@tbrgeek/spotify-mcp"), homepage: "https://github.com/marcelmarais/spotify-mcp-server" },
  { id: "unity", name: "Unity", category: "media", description: "Drive the Unity editor.", paste: uvx("unity", "mcp-for-unity"), homepage: "https://github.com/CoplayDev/unity-mcp" },
];

export function searchMcpLibrary(query: string, category: McpLibraryCategory | "all" = "all"): McpLibraryEntry[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return MCP_LIBRARY.filter((entry) => {
    if (category !== "all" && entry.category !== category) return false;
    const hay = `${entry.name} ${entry.description} ${entry.id}`.toLowerCase();
    return words.every((word) => hay.includes(word));
  });
}
