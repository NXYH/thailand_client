"use client"

import { useState } from "react"

import { TextField } from "@/components/admin/fields"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { checkLogin, hashPassword } from "@/lib/auth"
import { validEmail } from "@/lib/quote"
import { newId } from "@/lib/image"
import { staff } from "@/lib/store"

export function Login({ onLogin }: { onLogin: (id: string) => void }) {
  const list = staff.use()
  const first = list.length === 0
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setBusy(true)
    try {
      if (first) {
        if (!name.trim() || !email.trim() || !validEmail(email.trim())) return setError("Enter your name and a valid email.")
        if (password.length < 8) return setError("Use a password of at least 8 characters.")
        const owner = { id: newId(), name: name.trim(), email: email.trim(), passHash: await hashPassword(email.trim(), password), role: "owner" as const, sections: [] }
        if (await staff.set([owner])) onLogin(owner.id)
      } else {
        const s = await checkLogin(list, email.trim(), password)
        if (s) onLogin(s.id)
        else setError("That email and password don't match.")
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-muted/40 px-4 py-12">
      <Card className="w-full max-w-md">
        <CardContent>
          <form onSubmit={submit} className="grid gap-4">
            <h1 className="font-display text-4xl">{first ? "Create the owner account" : "Admin login"}</h1>
            <div className="h-1 w-12 rounded-full bg-primary" />
            {first && <TextField label="Your name" value={name} onChange={setName} />}
            <TextField label="Email" type="email" value={email} onChange={setEmail} />
            <TextField label="Password" type="password" value={password} onChange={setPassword} hint={first ? "At least 8 characters" : undefined} error={error} />
            <Button type="submit" size="lg" disabled={busy}>{first ? "Create account" : "Log in"}</Button>
            <p className="text-xs text-muted-foreground">Demo login: saved only in this browser.</p>
          </form>
        </CardContent>
      </Card>
    </main>
  )
}
