import { readFileSync, writeFileSync, mkdirSync, existsSync } from "fs";
import { resolve, dirname, basename } from "path";
import { glob } from "glob";
import OpenAI from "openai";
import ignore from "ignore";

interface Config {
  openaiKey: string;
  model: string;
  include: string[];
  exclude: string[];
  output: string;
  repoName?: string;
}

interface Opts {
  readme?: boolean;
  api?: boolean;
}

function loadIg(cfg: Config) {
  const ig = ignore();
  ig.add(cfg.exclude);
  const gitignorePath = resolve(".gitignore");
  if (existsSync(gitignorePath)) {
    ig.add(readFileSync(gitignorePath, "utf-8"));
  }
  return ig;
}

export async function generateDocs(cfg: Config, outputDir: string, opts: Opts) {
  if (!cfg.openaiKey) {
    console.error("OPENAI_API_KEY not set. Set it in config or env.");
    process.exit(1);
  }

  const openai = new OpenAI({ apiKey: cfg.openaiKey });
  const ig = loadIg(cfg);
  const allFiles: string[] = [];

  for (const pattern of cfg.include) {
    const files = await glob(pattern, { nodir: true, dot: false });
    for (const f of files) {
      if (!ig.ignores(f)) allFiles.push(f);
    }
  }

  if (allFiles.length === 0) {
    console.log("No source files matched.");
    return;
  }

  console.log(`Found ${allFiles.length} source files.`);

  if (!existsSync(outputDir)) mkdirSync(outputDir, { recursive: true });

  if (!opts.api) await genReadme(openai, cfg, allFiles, outputDir);
  if (!opts.readme) await genApiDocs(openai, cfg, allFiles, outputDir);

  console.log(`Docs generated in ${outputDir}`);
}

async function genReadme(openai: OpenAI, cfg: Config, files: string[], outDir: string) {
  console.log("Generating README.md...");
  const summaries = await summarizeFiles(openai, cfg.model, files);
  const combined = summaries.join("\n\n");

  const prompt = `You are an expert technical writer. Based on the following code summaries, write a professional README.md for this project. Include:
- Project name and description
- Features
- Installation
- Quick start / usage
- API overview (brief)
- Contributing
- License

Only output the markdown content, no extra commentary.

Code summaries:
${combined}`;

  const resp = await openai.chat.completions.create({
    model: cfg.model,
    messages: [{ role: "user", content: prompt }],
    max_tokens: 4096,
  });

  const readme = resp.choices[0]?.message?.content || "";
  writeFileSync(resolve(outDir, "README.md"), readme, "utf-8");
}

async function genApiDocs(openai: OpenAI, cfg: Config, files: string[], outDir: string) {
  console.log("Generating API docs...");
  const apiDir = resolve(outDir, "api");
  if (!existsSync(apiDir)) mkdirSync(apiDir, { recursive: true });

  for (const file of files) {
    const content = readFileSync(file, "utf-8");
    if (content.length < 50) continue;

    const resp = await openai.chat.completions.create({
      model: cfg.model,
      messages: [
        { role: "system", content: "You are a technical writer. Generate API documentation in markdown for the following source code. Include function signatures, parameters, return values, and usage examples. Only output markdown." },
        { role: "user", content: `File: ${file}\n\n\`\`\`\n${content.slice(0, 8000)}\n\`\`\`` }
      ],
      max_tokens: 2048,
    });

    const doc = resp.choices[0]?.message?.content || "";
    const outFile = resolve(apiDir, basename(file).replace(/\.[^.]+$/, "") + ".md");
    writeFileSync(outFile, doc, "utf-8");
    console.log(`  docs/api/${basename(outFile)}`);
  }
}

async function summarizeFiles(openai: OpenAI, model: string, files: string[]): Promise<string[]> {
  const summaries: string[] = [];
  const batchSize = 5;

  for (let i = 0; i < files.length; i += batchSize) {
    const batch = files.slice(i, i + batchSize);
    const batchContent = batch.map(f => {
      const content = readFileSync(f, "utf-8").slice(0, 2000);
      return `--- ${f} ---\n${content}`;
    }).join("\n\n");

    const resp = await openai.chat.completions.create({
      model,
      messages: [
        { role: "system", content: "Summarize each source file's purpose, key exports, and dependencies. Be concise. Output as bullet points per file." },
        { role: "user", content: batchContent }
      ],
      max_tokens: 2048,
    });

    const summary = resp.choices[0]?.message?.content || "";
    summaries.push(summary);
    console.log(`  Summarized files ${i + 1}-${Math.min(i + batchSize, files.length)}`);
  }

  return summaries;
}
