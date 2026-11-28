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

test("cartItems sorts mixed ids into tours, packages and cars", async () => {
  const { cartItems, tripCount, pkgKey, carKey } = await import("./cart.ts")
  const tour = t("a"), pkg = { id: "a", published: true }, car = { id: "v", published: true }, hidden = { id: "h", published: false }
  const items = cartItems(["a", pkgKey("a"), carKey("v"), carKey("h"), pkgKey("gone")], [tour], [pkg] as never, [car, hidden] as never)
  assert.deepEqual(items, { tours: [tour], packages: [pkg], cars: [car] })
  assert.equal(tripCount(items), 3)
})
