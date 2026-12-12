/**
 * The CLI library: command-line tools bots commonly need. Each entry says how to find the tool on this computer
 * (`bin`) and how to install it with each package manager. Ids are plain package names, never shell text: the server
 * builds the argument list itself and only ever installs what is in this list.
 */
export type CliCategory = "dev" | "cloud" | "ai" | "data" | "media" | "system" | "security" | "web";

export type CliManager = "winget" | "brew" | "apt" | "npm" | "pip" | "cargo";

export interface CliLibraryEntry {
  id: string;
  name: string;
  description: string;
  category: CliCategory;
  /** The executable to look for on PATH. */
  bin: string;
  /** Arguments that print a version; default `--version`. */
  versionArgs?: readonly string[];
  /** Package id per manager. */
  install: Partial<Record<CliManager, string>>;
  homepage: string;
}

export const CLI_CATEGORIES: ReadonlyArray<{ id: CliCategory; label: string }> = [
  { id: "dev", label: "Developer" },
  { id: "cloud", label: "Cloud and deploy" },
  { id: "ai", label: "AI agents" },
  { id: "data", label: "Data" },
  { id: "media", label: "Media" },
  { id: "system", label: "System" },
  { id: "security", label: "Secrets and security" },
  { id: "web", label: "Web and network" },
];

/** A package id is letters, digits and `@ / . _ + -` only, so it can never carry shell syntax. */
export const SAFE_PACKAGE_ID = /^[A-Za-z0-9@][A-Za-z0-9@/._+\[\]-]{0,99}$/;

export const CLI_LIBRARY: readonly CliLibraryEntry[] = [
  { id: "git", name: "Git", category: "dev", description: "Version control.", bin: "git", install: { winget: "Git.Git", brew: "git", apt: "git" }, homepage: "https://git-scm.com" },
  { id: "gh", name: "GitHub CLI", category: "dev", description: "Repos, issues, pull requests and Actions from the terminal.", bin: "gh", install: { winget: "GitHub.cli", brew: "gh", apt: "gh" }, homepage: "https://cli.github.com" },
  { id: "glab", name: "GitLab CLI", category: "dev", description: "GitLab merge requests, issues and pipelines.", bin: "glab", install: { winget: "GLab.GLab", brew: "glab" }, homepage: "https://gitlab.com/gitlab-org/cli" },
  { id: "node", name: "Node.js", category: "dev", description: "JavaScript runtime with npm.", bin: "node", install: { winget: "OpenJS.NodeJS.LTS", brew: "node", apt: "nodejs" }, homepage: "https://nodejs.org" },
  { id: "pnpm", name: "pnpm", category: "dev", description: "Fast, disk-efficient package manager.", bin: "pnpm", install: { npm: "pnpm", brew: "pnpm", winget: "pnpm.pnpm" }, homepage: "https://pnpm.io" },
  { id: "bun", name: "Bun", category: "dev", description: "JavaScript runtime, bundler and package manager.", bin: "bun", install: { winget: "Oven-sh.Bun", brew: "bun", npm: "bun" }, homepage: "https://bun.sh" },
  { id: "deno", name: "Deno", category: "dev", description: "Secure TypeScript and JavaScript runtime.", bin: "deno", install: { winget: "DenoLand.Deno", brew: "deno", npm: "deno" }, homepage: "https://deno.com" },
  { id: "python", name: "Python 3", category: "dev", description: "Python interpreter.", bin: "python", install: { winget: "Python.Python.3.12", brew: "python", apt: "python3" }, homepage: "https://python.org" },
  { id: "uv", name: "uv", category: "dev", description: "Very fast Python package and project manager (runs uvx).", bin: "uv", install: { winget: "astral-sh.uv", brew: "uv", pip: "uv" }, homepage: "https://docs.astral.sh/uv/" },
  { id: "go", name: "Go", category: "dev", description: "The Go toolchain.", bin: "go", versionArgs: ["version"], install: { winget: "GoLang.Go", brew: "go", apt: "golang" }, homepage: "https://go.dev" },
  { id: "rust", name: "Rust (rustup)", category: "dev", description: "Rust toolchain installer.", bin: "rustup", install: { winget: "Rustlang.Rustup", brew: "rustup" }, homepage: "https://rustup.rs" },
  { id: "typescript", name: "TypeScript", category: "dev", description: "The tsc compiler.", bin: "tsc", install: { npm: "typescript" }, homepage: "https://www.typescriptlang.org" },
  { id: "prettier", name: "Prettier", category: "dev", description: "Code formatter.", bin: "prettier", install: { npm: "prettier" }, homepage: "https://prettier.io" },
  { id: "eslint", name: "ESLint", category: "dev", description: "JavaScript and TypeScript linter.", bin: "eslint", install: { npm: "eslint" }, homepage: "https://eslint.org" },
  { id: "ruff", name: "Ruff", category: "dev", description: "Fast Python linter and formatter.", bin: "ruff", install: { pip: "ruff", brew: "ruff", winget: "astral-sh.ruff" }, homepage: "https://docs.astral.sh/ruff/" },
  { id: "code", name: "VS Code (code)", category: "dev", description: "Open folders and manage extensions in VS Code.", bin: "code", install: { winget: "Microsoft.VisualStudioCode", brew: "visual-studio-code" }, homepage: "https://code.visualstudio.com" },
  { id: "make", name: "GNU Make", category: "dev", description: "Run Makefile build recipes.", bin: "make", install: { winget: "GnuWin32.Make", brew: "make", apt: "make" }, homepage: "https://www.gnu.org/software/make/" },
  { id: "cmake", name: "CMake", category: "dev", description: "Cross-platform build generator.", bin: "cmake", install: { winget: "Kitware.CMake", brew: "cmake", apt: "cmake" }, homepage: "https://cmake.org" },
  { id: "docker", name: "Docker", category: "dev", description: "Build and run containers.", bin: "docker", install: { winget: "Docker.DockerDesktop", brew: "docker", apt: "docker.io" }, homepage: "https://docker.com" },
  { id: "playwright", name: "Playwright", category: "dev", description: "Browser testing and automation.", bin: "playwright", install: { npm: "playwright" }, homepage: "https://playwright.dev" },
  // Cloud
  { id: "aws", name: "AWS CLI", category: "cloud", description: "Amazon Web Services.", bin: "aws", install: { winget: "Amazon.AWSCLI", brew: "awscli", apt: "awscli" }, homepage: "https://aws.amazon.com/cli/" },
  { id: "az", name: "Azure CLI", category: "cloud", description: "Microsoft Azure.", bin: "az", install: { winget: "Microsoft.AzureCLI", brew: "azure-cli" }, homepage: "https://learn.microsoft.com/cli/azure/" },
  { id: "gcloud", name: "Google Cloud CLI", category: "cloud", description: "Google Cloud Platform.", bin: "gcloud", install: { winget: "Google.CloudSDK", brew: "google-cloud-sdk" }, homepage: "https://cloud.google.com/sdk" },
  { id: "kubectl", name: "kubectl", category: "cloud", description: "Control Kubernetes clusters.", bin: "kubectl", versionArgs: ["version", "--client"], install: { winget: "Kubernetes.kubectl", brew: "kubernetes-cli" }, homepage: "https://kubernetes.io/docs/reference/kubectl/" },
  { id: "helm", name: "Helm", category: "cloud", description: "Kubernetes package manager.", bin: "helm", versionArgs: ["version"], install: { winget: "Helm.Helm", brew: "helm" }, homepage: "https://helm.sh" },
  { id: "terraform", name: "Terraform", category: "cloud", description: "Infrastructure as code.", bin: "terraform", versionArgs: ["version"], install: { winget: "Hashicorp.Terraform", brew: "terraform" }, homepage: "https://terraform.io" },
  { id: "vercel", name: "Vercel CLI", category: "cloud", description: "Deploy to Vercel.", bin: "vercel", install: { npm: "vercel" }, homepage: "https://vercel.com/docs/cli" },
  { id: "netlify", name: "Netlify CLI", category: "cloud", description: "Deploy to Netlify.", bin: "netlify", install: { npm: "netlify-cli" }, homepage: "https://docs.netlify.com/cli/get-started/" },
  { id: "wrangler", name: "Wrangler", category: "cloud", description: "Cloudflare Workers, KV and R2.", bin: "wrangler", install: { npm: "wrangler" }, homepage: "https://developers.cloudflare.com/workers/wrangler/" },
  { id: "cloudflared", name: "cloudflared", category: "cloud", description: "Cloudflare Tunnel.", bin: "cloudflared", install: { winget: "Cloudflare.cloudflared", brew: "cloudflared" }, homepage: "https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/" },
  { id: "firebase", name: "Firebase CLI", category: "cloud", description: "Firebase hosting, functions and rules.", bin: "firebase", install: { npm: "firebase-tools" }, homepage: "https://firebase.google.com/docs/cli" },
  { id: "supabase", name: "Supabase CLI", category: "cloud", description: "Local Supabase and migrations.", bin: "supabase", install: { npm: "supabase", brew: "supabase" }, homepage: "https://supabase.com/docs/guides/cli" },
  { id: "railway", name: "Railway CLI", category: "cloud", description: "Deploy to Railway.", bin: "railway", install: { npm: "@railway/cli", brew: "railway" }, homepage: "https://docs.railway.com/guides/cli" },
  { id: "flyctl", name: "Fly.io (flyctl)", category: "cloud", description: "Deploy to Fly.io.", bin: "flyctl", install: { winget: "Fly-io.flyctl", brew: "flyctl" }, homepage: "https://fly.io/docs/flyctl/" },
  { id: "heroku", name: "Heroku CLI", category: "cloud", description: "Heroku apps and add-ons.", bin: "heroku", install: { winget: "Heroku.HerokuCLI", brew: "heroku" }, homepage: "https://devcenter.heroku.com/articles/heroku-cli" },
  { id: "stripe", name: "Stripe CLI", category: "cloud", description: "Test webhooks and call the Stripe API.", bin: "stripe", install: { winget: "Stripe.StripeCli", brew: "stripe-cli" }, homepage: "https://docs.stripe.com/stripe-cli" },
  { id: "tailscale", name: "Tailscale", category: "cloud", description: "Private network between your machines.", bin: "tailscale", install: { winget: "Tailscale.Tailscale", brew: "tailscale" }, homepage: "https://tailscale.com" },
  // AI
  { id: "claude-code", name: "Claude Code", category: "ai", description: "Anthropic's coding agent.", bin: "claude", install: { npm: "@anthropic-ai/claude-code" }, homepage: "https://docs.claude.com/claude-code" },
  { id: "codex", name: "Codex CLI", category: "ai", description: "OpenAI's coding agent.", bin: "codex", install: { npm: "@openai/codex", brew: "codex" }, homepage: "https://github.com/openai/codex" },
  { id: "gemini", name: "Gemini CLI", category: "ai", description: "Google's coding agent.", bin: "gemini", install: { npm: "@google/gemini-cli" }, homepage: "https://github.com/google-gemini/gemini-cli" },
  { id: "ollama", name: "Ollama", category: "ai", description: "Run open models locally.", bin: "ollama", install: { winget: "Ollama.Ollama", brew: "ollama" }, homepage: "https://ollama.com" },
  { id: "huggingface", name: "Hugging Face CLI", category: "ai", description: "Download models and datasets.", bin: "huggingface-cli", install: { pip: "huggingface_hub[cli]" }, homepage: "https://huggingface.co/docs/huggingface_hub/guides/cli" },
  // Data
  { id: "jq", name: "jq", category: "data", description: "Query and reshape JSON.", bin: "jq", install: { winget: "jqlang.jq", brew: "jq", apt: "jq" }, homepage: "https://jqlang.org" },
  { id: "yq", name: "yq", category: "data", description: "Query and edit YAML, JSON and XML.", bin: "yq", install: { winget: "MikeFarah.yq", brew: "yq" }, homepage: "https://github.com/mikefarah/yq" },
  { id: "sqlite3", name: "SQLite", category: "data", description: "SQLite shell.", bin: "sqlite3", install: { winget: "SQLite.SQLite", brew: "sqlite", apt: "sqlite3" }, homepage: "https://sqlite.org" },
  { id: "duckdb", name: "DuckDB", category: "data", description: "Analytical SQL on files.", bin: "duckdb", install: { winget: "DuckDB.cli", brew: "duckdb" }, homepage: "https://duckdb.org" },
  { id: "psql", name: "PostgreSQL client (psql)", category: "data", description: "Talk to Postgres.", bin: "psql", install: { brew: "libpq", apt: "postgresql-client" }, homepage: "https://www.postgresql.org" },
  { id: "pandoc", name: "Pandoc", category: "data", description: "Convert between document formats.", bin: "pandoc", install: { winget: "JohnMacFarlane.Pandoc", brew: "pandoc", apt: "pandoc" }, homepage: "https://pandoc.org" },
  // Media
  { id: "ffmpeg", name: "FFmpeg", category: "media", description: "Convert, trim and merge audio and video.", bin: "ffmpeg", versionArgs: ["-version"], install: { winget: "Gyan.FFmpeg", brew: "ffmpeg", apt: "ffmpeg" }, homepage: "https://ffmpeg.org" },
  { id: "yt-dlp", name: "yt-dlp", category: "media", description: "Download video and audio from many sites.", bin: "yt-dlp", install: { winget: "yt-dlp.yt-dlp", brew: "yt-dlp", pip: "yt-dlp" }, homepage: "https://github.com/yt-dlp/yt-dlp" },
  { id: "imagemagick", name: "ImageMagick", category: "media", description: "Convert and edit images.", bin: "magick", install: { winget: "ImageMagick.ImageMagick", brew: "imagemagick", apt: "imagemagick" }, homepage: "https://imagemagick.org" },
  { id: "whisper", name: "Whisper", category: "media", description: "Speech to text.", bin: "whisper", install: { pip: "openai-whisper" }, homepage: "https://github.com/openai/whisper" },
  // System
  { id: "ripgrep", name: "ripgrep", category: "system", description: "Very fast text search.", bin: "rg", install: { winget: "BurntSushi.ripgrep.MSVC", brew: "ripgrep", apt: "ripgrep" }, homepage: "https://github.com/BurntSushi/ripgrep" },
  { id: "fd", name: "fd", category: "system", description: "Friendly file finder.", bin: "fd", install: { winget: "sharkdp.fd", brew: "fd", apt: "fd-find" }, homepage: "https://github.com/sharkdp/fd" },
  { id: "bat", name: "bat", category: "system", description: "cat with syntax highlighting.", bin: "bat", install: { winget: "sharkdp.bat", brew: "bat", apt: "bat" }, homepage: "https://github.com/sharkdp/bat" },
  { id: "fzf", name: "fzf", category: "system", description: "Fuzzy finder.", bin: "fzf", install: { winget: "junegunn.fzf", brew: "fzf", apt: "fzf" }, homepage: "https://github.com/junegunn/fzf" },
  { id: "7zip", name: "7-Zip", category: "system", description: "Archives of all kinds.", bin: "7z", versionArgs: [], install: { winget: "7zip.7zip", brew: "sevenzip", apt: "p7zip-full" }, homepage: "https://7-zip.org" },
  { id: "powershell", name: "PowerShell 7", category: "system", description: "Modern cross-platform shell.", bin: "pwsh", install: { winget: "Microsoft.PowerShell", brew: "powershell" }, homepage: "https://github.com/PowerShell/PowerShell" },
  { id: "neovim", name: "Neovim", category: "system", description: "Terminal text editor.", bin: "nvim", install: { winget: "Neovim.Neovim", brew: "neovim", apt: "neovim" }, homepage: "https://neovim.io" },
  // Security
  { id: "op", name: "1Password CLI", category: "security", description: "Read secrets from 1Password.", bin: "op", install: { winget: "AgileBits.1Password.CLI", brew: "1password-cli" }, homepage: "https://developer.1password.com/docs/cli/" },
  { id: "bw", name: "Bitwarden CLI", category: "security", description: "Read logins from Bitwarden.", bin: "bw", install: { npm: "@bitwarden/cli", winget: "Bitwarden.CLI", brew: "bitwarden-cli" }, homepage: "https://bitwarden.com/help/cli/" },
  { id: "doppler", name: "Doppler", category: "security", description: "Secrets manager CLI.", bin: "doppler", install: { winget: "Doppler.doppler", brew: "dopplerhq/cli/doppler" }, homepage: "https://docs.doppler.com/docs/cli" },
  { id: "gpg", name: "GnuPG", category: "security", description: "Encrypt and sign.", bin: "gpg", install: { winget: "GnuPG.GnuPG", brew: "gnupg", apt: "gnupg" }, homepage: "https://gnupg.org" },
  // Web
  { id: "curl", name: "curl", category: "web", description: "Transfer data over HTTP and more.", bin: "curl", install: { winget: "cURL.cURL", brew: "curl", apt: "curl" }, homepage: "https://curl.se" },
  { id: "wget", name: "wget", category: "web", description: "Download files and mirror sites.", bin: "wget", install: { winget: "JernejSimoncic.Wget", brew: "wget", apt: "wget" }, homepage: "https://www.gnu.org/software/wget/" },
  { id: "ngrok", name: "ngrok", category: "web", description: "Expose a local port to the internet.", bin: "ngrok", install: { winget: "Ngrok.Ngrok", brew: "ngrok" }, homepage: "https://ngrok.com" },
  { id: "httpie", name: "HTTPie", category: "web", description: "Human-friendly HTTP client.", bin: "http", install: { pip: "httpie", brew: "httpie", winget: "HTTPie.HTTPie" }, homepage: "https://httpie.io" },
];

export function findCli(id: string): CliLibraryEntry | undefined {
  return CLI_LIBRARY.find((entry) => entry.id === id);
}

export function searchCliLibrary(query: string, category: CliCategory | "all" = "all"): CliLibraryEntry[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return CLI_LIBRARY.filter((entry) => {
    if (category !== "all" && entry.category !== category) return false;
    const hay = `${entry.name} ${entry.description} ${entry.id} ${entry.bin}`.toLowerCase();
    return words.every((word) => hay.includes(word));
  });
}

/** The argument list that installs `id` with `manager`, or null when that manager has no package for it. */
export function installCommand(entry: CliLibraryEntry, manager: CliManager): { command: string; args: string[] } | null {
  const pkg = entry.install[manager];
  if (!pkg || !SAFE_PACKAGE_ID.test(pkg)) return null;
  switch (manager) {
    case "winget": return { command: "winget", args: ["install", "-e", "--id", pkg, "--accept-package-agreements", "--accept-source-agreements"] };
    case "brew": return { command: "brew", args: ["install", pkg] };
    case "apt": return { command: "sudo", args: ["-n", "apt-get", "install", "-y", pkg] };
    case "npm": return { command: "npm", args: ["install", "-g", pkg] };
    case "pip": return { command: "pip", args: ["install", "--user", pkg] };
    case "cargo": return { command: "cargo", args: ["install", pkg] };
  }
}
