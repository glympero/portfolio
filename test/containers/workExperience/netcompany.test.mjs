import { test } from "node:test";
import assert from "node:assert/strict";
import { netcompany } from "../../../src/containers/workExperience/netcompany.js";

test("Netcompany lists Lead Engineer / Team Leader then Senior Software Developer", () => {
  assert.deepEqual(netcompany.roles, [
    { title: "Lead Engineer / Team Leader", period: "2022 – Present" },
    { title: "Senior Software Developer", period: "2020 – 2022" },
  ]);
});

test("Netcompany mentions the architecture-graph tool, linking to system-graph with no numbers", () => {
  const { text, link } = netcompany.architectureGraph;
  assert.match(text, /architecture-graph tool/);
  assert.match(text, /system-graph/);
  assert.equal(link, "https://github.com/glympero/system-graph");
  assert.doesNotMatch(text, /\d/);
});

test("Netcompany states the full-stack Spring Boot work", () => {
  assert.match(netcompany.fullStack, /Spring Boot/);
  assert.match(netcompany.fullStack, /hexagonal architecture/);
  assert.match(netcompany.fullStack, /REST endpoints/);
  assert.doesNotMatch(netcompany.fullStack, /Kafka|messaging/i);
});

test("the rendered Netcompany entry states no team-size number", async () => {
  const { default: React } = await import("react");
  const { renderToStaticMarkup } = await import("react-dom/server");
  const { default: WorkExperience } = await import(
    "../../../src/containers/workExperience/workExperience.js"
  );
  const html = renderToStaticMarkup(React.createElement(WorkExperience));
  const entry = html.slice(html.indexOf("Netcompany"), html.indexOf("Technologies:"));
  assert.ok(entry.includes("EUIPO"), "found the Netcompany entry");
  assert.doesNotMatch(entry, /Team size/i);
  assert.ok(entry.includes("hexagonal architecture"), "full-stack line is rendered");
});
