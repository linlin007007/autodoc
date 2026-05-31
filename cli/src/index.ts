import { Command } from "commander";
import { readFileSync, existsSync } from "fs";
import { join, resolve } from "path";
import { generateDocs } from "./generator.js";

const program = new Command();

program
  .name("autodoc")
  .description("AI-powered documentation generator")
  .version("0.1.0");

program
  .command("init")
  .description("Create .autodoc config file")
  .argument("[dir]", "project directory", ".")
  .action(async (dir: string) => {
    const cfg = {
      openaiKey: process.env.OPENAI_API_KEY || "",
      model: "gpt-4o",
      include: ["src/**/*.ts", "src/**/*.tsx", "src/**/*.js", "src/**/*.jsx", "src/**/*.py", "src/**/*.go", "src/**/*.rs"],
      exclude: ["node_modules", "dist", "build", ".git"],
      output: "./docs",
    };
    const path = join(resolve(dir), ".autodoc.json");
    await import("fs").then(fs => fs.writeFileSync(path, JSON.stringify(cfg, null, 2)));
    console.log(`Created ${path}`);
  });

program
  .command("generate")
  .description("Generate documentation for the project")
  .option("-c, --config <path>", "config file path", ".autodoc.json")
  .option("-o, --output <dir>", "output directory")
  .option("--readme", "generate README.md only")
  .option("--api", "generate API docs only")
  .action(async (opts) => {
    const cfgPath = resolve(opts.config);
    if (!existsSync(cfgPath)) {
      console.error("Config not found. Run `autodoc init` first.");
      process.exit(1);
    }
    const cfg = JSON.parse(readFileSync(cfgPath, "utf-8"));
    const outputDir = opts.output ? resolve(opts.output) : resolve(cfg.output || "./docs");
    await generateDocs(cfg, outputDir, opts);
  });

program.parse();
