import { test } from "node:test";
import assert from "node:assert/strict";
import { createHandler } from "../../src/chat/chatHandler.mjs";

const client = {
  responses: {
    create: async () => ({
      output_text: "I'm based in Athens.",
      output: [
        {
          type: "message",
          content: [
            {
              type: "output_text",
              annotations: [{ type: "file_citation", filename: "01-profile.md" }],
            },
          ],
        },
      ],
    }),
  },
};

const post = (body) => ({ httpMethod: "POST", body: JSON.stringify(body) });

test("a question returns JSON with the reply and its source sections", async () => {
  const handler = createHandler({ client, vectorStoreId: "vs_x" });
  const res = await handler(post({ message: "Where are you based?", history: [] }));
  assert.equal(res.statusCode, 200);
  assert.equal(res.headers["Content-Type"], "application/json");
  assert.deepEqual(JSON.parse(res.body), {
    reply: "I'm based in Athens.",
    sources: ["Profile"],
    refused: false,
  });
});

test("only POST is allowed", async () => {
  const res = await createHandler({ client, vectorStoreId: "vs_x" })({ httpMethod: "GET" });
  assert.equal(res.statusCode, 405);
});

test("a missing message or vector store id is a 400", async () => {
  assert.equal((await createHandler({ client, vectorStoreId: "vs_x" })(post({}))).statusCode, 400);
  assert.equal(
    (await createHandler({ client, vectorStoreId: "" })(post({ message: "Hi there" }))).statusCode,
    400
  );
});

test("a model failure is a 500, not a crash", async () => {
  const failing = { responses: { create: async () => { throw new Error("boom"); } } };
  const original = console.error;
  console.error = () => {};
  try {
    const res = await createHandler({ client: failing, vectorStoreId: "vs_x" })(
      post({ message: "Hello there" })
    );
    assert.equal(res.statusCode, 500);
  } finally {
    console.error = original;
  }
});
