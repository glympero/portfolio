import { test } from "node:test";
import assert from "node:assert/strict";
import { mlCoursework } from "../../../src/containers/education/learning.js";

test("ML coursework shows each course with its real status", () => {
  assert.deepEqual(mlCoursework.courses, [
    {
      name: "Supervised Machine Learning: Regression and Classification",
      status: "Completed",
    },
    { name: "Advanced Learning Algorithms", status: "In progress" },
  ]);
});

test("ML coursework says the specialization is not complete", () => {
  assert.match(mlCoursework.note, /specialization not complete/i);
});
