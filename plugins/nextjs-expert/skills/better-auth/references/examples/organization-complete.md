---
name: organization-complete
description: Complete example of organization/multi-tenant setup
when-to-use: saas app, multi-tenant, organization example
keywords: organization example, saas, multi-tenant, teams
priority: medium
requires: basic-usage.md, plugins/organization.md
related: plugins/organization.md
---

# Better Auth Organization Complete Example

## When to Use

- Building B2B/SaaS multi-tenant apps
- Team management implementation
- Role-based access within orgs
- Organization switcher UI

## Why This Example

| Feature | Coverage |
|---------|----------|
| Create org | Name, slug, limits |
| Members | Invite, remove, roles |
| Switcher | Multi-org navigation |
| Permissions | RBAC configuration |

## Server Setup

```typescript
// modules/auth/src/services/auth.ts
import { betterAuth } from "better-auth"
import { prismaAdapter } from "better-auth/adapters/prisma"
import { organization } from "better-auth/plugins"
import { createAccessControl } from "better-auth/plugins/access"
import { adminAc, defaultStatements, memberAc, ownerAc } from "better-auth/plugins/organization/access"
import { prisma } from "@/modules/cores/db/prisma"

// Permissions are resource -> actions statements, not strings
export const ac = createAccessControl({
  ...defaultStatements,
  project: ["create", "read", "update", "delete"]
})

export const roles = {
  owner: ac.newRole({ ...ownerAc.statements, project: ["create", "read", "update", "delete"] }),
  admin: ac.newRole({ ...adminAc.statements, project: ["create", "read", "update"] }),
  member: ac.newRole({ ...memberAc.statements, project: ["read"] })
}

export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  plugins: [
    organization({
      allowUserToCreateOrganization: true,
      organizationLimit: 5,
      membershipLimit: 100,
      requireEmailVerificationOnInvitation: true,  // an unverified sign-up cannot accept an invitation sent to someone else
      ac,
      roles
    })
  ]
})
```

## Enforce the `project` rights on the server

The roles above only describe who may do what. Better Auth enforces its own endpoints (members, invitations) but never your `project` actions: check them yourself in every Server Action or route that touches a project. A hidden button is not a check.

```typescript
// modules/projects/src/actions/update-project.ts
"use server"
import { headers } from "next/headers"
import { auth } from "@/modules/auth/src/services/auth"

export async function updateProject(projectId: string, name: string) {
  const requestHeaders = await headers()
  const session = await auth.api.getSession({ headers: requestHeaders })
  if (!session) throw new Error("Unauthorized")

  // Checks the role of the signed-in user in the active organization
  const { success } = await auth.api.hasPermission({
    headers: requestHeaders,
    body: { permissions: { project: ["update"] } }
  })
  if (!success) throw new Error("Forbidden")

  // The project must belong to the active organization too: load it by id and organizationId
  // await db.project.update({ where: { id: projectId, organizationId: session.session.activeOrganizationId }, data: { name } })
}
```

## Client Setup

```typescript
import { createAuthClient } from "better-auth/react"
import { organizationClient } from "better-auth/client/plugins"

export const authClient = createAuthClient({
  // Pass the same ac and roles so permission checks are typed
  plugins: [organizationClient({ ac, roles })]
})
```

## Organization Management

```typescript
"use client"
import { authClient } from "@/modules/auth/src/hooks/auth-client"

export function OrganizationManager() {
  const { data: org } = authClient.useActiveOrganization()

  async function createOrg() {
    await authClient.organization.create({ name: "My Org", slug: "my-org" })
  }

  async function inviteMember(formData: FormData) {
    await authClient.organization.inviteMember({ email: String(formData.get("email")), role: "member" })
  }

  async function removeMember(memberIdOrEmail: string) {
    await authClient.organization.removeMember({ memberIdOrEmail })
  }

  async function updateRole(memberId: string, role: "admin" | "member") {
    await authClient.organization.updateMemberRole({ memberId, role })
  }

  return (
    <div>
      <h1>{org?.name}</h1>
      <button onClick={createOrg}>Create Org</button>
      <form action={inviteMember}>
        <input name="email" type="email" placeholder="Email" />
        <button type="submit">Invite</button>
      </form>
      {org?.members.map(m => (
        <div key={m.id}>
          {m.role}
          <button onClick={() => updateRole(m.id, "admin")}>Make admin</button>
          <button onClick={() => removeMember(m.id)}>Remove</button>
        </div>
      ))}
    </div>
  )
}
```

## Organization Switcher

```typescript
"use client"
export function OrgSwitcher() {
  const { data: orgs } = authClient.useListOrganizations()
  const { data: active } = authClient.useActiveOrganization()

  return (
    <select
      value={active?.id}
      onChange={e => authClient.organization.setActive({ organizationId: e.target.value })}
    >
      {orgs?.map(org => (
        <option key={org.id} value={org.id}>{org.name}</option>
      ))}
    </select>
  )
}
```

## Accept Invitation

```typescript
// From email link with token
await authClient.organization.acceptInvitation({ invitationId: "..." })
```
