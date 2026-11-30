// Node module hooks that let `node --test` import Gatsby source files:
// - resolves the webpack aliases from gatsby-node.js (components, containers, …)
// - transpiles JSX in src/**/*.js with @babel/core + @babel/preset-react,
//   which Gatsby already installs (no extra dependencies).
// Registered by test/support/register.mjs via `node --import`.
import { existsSync, readFileSync, statSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";
import { transformAsync } from "@babel/core";

const root = fileURLToPath(new URL("../../", import.meta.url));
const src = path.join(root, "src");
const ALIASES = ["components", "containers", "styles", "images", "hooks"];

const toFile = (base) => {
  for (const candidate of [base, `${base}.js`, path.join(base, "index.js")]) {
    if (existsSync(candidate) && statSync(candidate).isFile()) return candidate;
  }
  return null;
};

export async function resolve(specifier, context, nextResolve) {
  const alias = ALIASES.find(
    (a) => specifier === a || specifier.startsWith(`${a}/`)
  );
  if (alias) {
    const file = toFile(path.join(src, specifier));
    if (file) return { url: pathToFileURL(file).href, shortCircuit: true };
  }
  if (
    specifier.startsWith(".") &&
    context.parentURL?.startsWith(pathToFileURL(src).href)
  ) {
    const file = toFile(fileURLToPath(new URL(specifier, context.parentURL)));
    if (file) return { url: pathToFileURL(file).href, shortCircuit: true };
  }
  return nextResolve(specifier, context);
}

export async function load(url, context, nextLoad) {
  if (url.startsWith(pathToFileURL(src).href) && url.endsWith(".js")) {
    const filename = fileURLToPath(url);
    const { code } = await transformAsync(
      (await nextLoad(url, { ...context, format: "module" })).source.toString(),
      { filename, babelrc: false, configFile: false, presets: ["@babel/preset-react"] }
    );
    return { format: "module", source: code, shortCircuit: true };
  }
  // webpack lets src import JSON without import attributes; mirror that so
  // components that read e.g. src/data/chatEvalResult.json can be rendered.
  if (url.startsWith(pathToFileURL(src).href) && url.endsWith(".json")) {
    const json = readFileSync(fileURLToPath(url), "utf8");
    return {
      format: "module",
      source: `export default ${JSON.stringify(JSON.parse(json))};`,
      shortCircuit: true,
    };
  }
  return nextLoad(url, context);
}
