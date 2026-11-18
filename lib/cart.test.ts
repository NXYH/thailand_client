import assert from "node:assert/strict"
import { test } from "node:test"
import { cartTours } from "./cart.ts"
import type { DayTour } from "./types.ts"

const t = (id: string, published = true) => ({ id, published }) as DayTour

test("cartTours keeps cart order and drops missing or unpublished", () => {
  const a = t("a"), b = t("b", false), c = t("c")
  assert.deepEqual(cartTours(["a", "gone", "b"], [a, b]), [a])
  assert.deepEqual(cartTours(["c", "a"], [a, c]), [c, a])
})
