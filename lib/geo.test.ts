import assert from "node:assert/strict"
import { test } from "node:test"

import { parseCoords } from "./geo.ts"

test("parseCoords", () => {
  assert.deepEqual(parseCoords("13.7563, 100.5018"), { lat: 13.7563, lng: 100.5018 })
  assert.equal(parseCoords("abc"), null)
  assert.equal(parseCoords("95, 10"), null)
})

test("parseCoords edge cases", () => {
  assert.deepEqual(parseCoords("-33.86, 151.21"), { lat: -33.86, lng: 151.21 })
  assert.deepEqual(parseCoords("13.75 100.5"), { lat: 13.75, lng: 100.5 })
  assert.deepEqual(parseCoords("13.75,100.5"), { lat: 13.75, lng: 100.5 })
  assert.equal(parseCoords("13.75"), null)
  assert.equal(parseCoords("10, 181"), null)
  assert.equal(parseCoords("-91, 10"), null)
  assert.equal(parseCoords(""), null)
})
