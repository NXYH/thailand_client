import assert from "node:assert/strict"
import { test } from "node:test"

import { parseCoords } from "./geo.ts"

test("parseCoords", () => {
  assert.deepEqual(parseCoords("13.7563, 100.5018"), { lat: 13.7563, lng: 100.5018 })
  assert.equal(parseCoords("abc"), null)
  assert.equal(parseCoords("95, 10"), null)
})
