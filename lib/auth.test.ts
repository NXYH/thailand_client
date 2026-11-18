import assert from "node:assert/strict"
import { test } from "node:test"
import { canManage, checkLogin, hashPassword } from "./auth.ts"
import type { Staff } from "./types.ts"

const owner = { id: "o", name: "O", email: "o@x.com", passHash: await hashPassword("o@x.com", "secret123"), role: "owner", sections: [] } as Staff
const staff = { id: "s", name: "S", email: "s@x.com", passHash: "", role: "staff", sections: ["tours"] } as Staff

test("hash ignores email case", async () => {
  assert.equal(await hashPassword("A@X.com", "pw"), await hashPassword("a@x.com", "pw"))
})
test("checkLogin", async () => {
  assert.equal(await checkLogin([owner], "O@x.com", "secret123"), owner)
  assert.equal(await checkLogin([owner], "o@x.com", "wrong"), null)
})
test("canManage", () => {
  assert.equal(canManage(owner, "blogs"), true)
  assert.equal(canManage(staff, "tours"), true)
  assert.equal(canManage(staff, "blogs"), false)
})
