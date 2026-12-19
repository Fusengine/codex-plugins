---
name: mongodb
description: Document database integration with MongoDB for flexible schema authentication
when-to-use: document database, flexible schema, MongoDB Atlas, existing mongodb infrastructure
keywords: MongoDB, NoSQL, adapter, document database, collections, flexible schema, atlas
priority: high
requires: installation.md, server-config.md
related: adapters/prisma.md, adapters/drizzle.md, concepts/database.md
---

# Better Auth MongoDB Adapter

## When to Use

- Document database requirements
- Flexible schema needed
- MongoDB Atlas deployment
- Existing MongoDB infrastructure

## Why MongoDB

| SQL | MongoDB |
|-----|---------|
| Fixed schema | Flexible documents |
| Relations required | Embedded data |
| Strict types | Schema-less |
| Vertical scaling | Horizontal scaling |

## Installation

```bash
bun add mongodb
```

## Configuration

```typescript
// modules/auth/src/services/auth.ts
import { betterAuth } from "better-auth"
import { mongodbAdapter } from "better-auth/adapters/mongodb"
import { MongoClient } from "mongodb"

const client = new MongoClient(process.env.MONGODB_URI!)
const db = client.db("myapp")

export const auth = betterAuth({
  database: mongodbAdapter(db)
})
```

## Connection Management

```typescript
// modules/cores/db/mongodb.ts
import { MongoClient } from "mongodb"

const uri = process.env.MONGODB_URI!
const options = {}

let clientPromise: Promise<MongoClient>

if (process.env.NODE_ENV === "development") {
  // Reuse one connection across hot reloads
  const globalWithMongo = global as typeof globalThis & {
    _mongoClientPromise?: Promise<MongoClient>
  }
  globalWithMongo._mongoClientPromise ??= new MongoClient(uri, options).connect()
  clientPromise = globalWithMongo._mongoClientPromise
} else {
  clientPromise = new MongoClient(uri, options).connect()
}

export { clientPromise }
```

## Collections Created

Better Auth creates these collections (singular by default; pass `{ usePlural: true }` to `mongodbAdapter` for plural names):
- `user` - User accounts
- `session` - Active sessions
- `account` - OAuth accounts
- `verification` - Email verifications

## Database Joins (stable since v1.7)

Joins moved out of `experimental` in 1.7 — configure them on `betterAuth`, not on the adapter:

```typescript
betterAuth({
  database: mongodbAdapter(db),
  advanced: { database: { joins: true } },  // was experimental: { joins: true } before 1.7
})
```

## Environment Variables

```bash
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/myapp
```

## Indexes (Recommended)

```javascript
db.user.createIndex({ email: 1 }, { unique: true })
db.session.createIndex({ token: 1 }, { unique: true })
db.session.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 })
```
