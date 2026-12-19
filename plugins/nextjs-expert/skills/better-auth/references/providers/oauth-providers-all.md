---
name: oauth-providers-all
description: Complete list of all 36 built-in OAuth providers
when-to-use: provider discovery, finding supported services, provider list
keywords: providers list, all providers, oauth services, supported providers
priority: medium
requires: providers/overview.md
related: providers/overview.md
---

# Better Auth - All OAuth Providers

## When to Use

- Quick reference for all providers
- Finding provider-specific scopes
- Choosing providers for your audience
- Setting up multiple providers

## Why Reference This List

| Need | Solution |
|------|----------|
| All config keys | Provider table |
| Default scopes | Scope column |
| Custom provider | Generic OAuth |
| Region-specific | Kakao, LINE, Naver, VK |

## Built-in Providers

All providers follow the same pattern:

```typescript
// Replace `github` with any config key from the table below
socialProviders: {
  github: {
    clientId: process.env.GITHUB_CLIENT_ID!,
    clientSecret: process.env.GITHUB_CLIENT_SECRET!
  }
}
```

TikTok is the exception: it takes `clientKey` (not `clientId`) plus `clientSecret`.

## Provider List

Default scopes are the ones the provider requests when you set none (`scope` adds to them, `disableDefaultScope: true` removes them). "None" means Better Auth requests no scope of its own.

| Provider | Config Key | Default scopes |
|----------|------------|----------------|
| Apple | `apple` | `email`, `name` |
| Atlassian | `atlassian` | `read:jira-user`, `offline_access` |
| Cloudflare | `cloudflare` | `user-details.read` |
| Cognito | `cognito` | `openid`, `profile`, `email` |
| Discord | `discord` | `identify`, `email` |
| Dropbox | `dropbox` | `account_info.read` |
| Facebook | `facebook` | `email`, `public_profile` |
| Figma | `figma` | `current_user:read` |
| GitHub | `github` | `read:user`, `user:email` |
| GitLab | `gitlab` | `read_user` |
| Google | `google` | `email`, `profile`, `openid` |
| HuggingFace | `huggingface` | `openid`, `profile`, `email` |
| Kakao | `kakao` | `account_email`, `profile_image`, `profile_nickname` |
| Kick | `kick` | `user:read` |
| LINE | `line` | `openid`, `profile`, `email` |
| Linear | `linear` | `read` |
| LinkedIn | `linkedin` | `profile`, `email`, `openid` |
| Microsoft | `microsoft` | `openid`, `profile`, `email`, `User.Read`, `offline_access` |
| Naver | `naver` | `profile`, `email` |
| Notion | `notion` | None |
| Paybin | `paybin` | `openid`, `email`, `profile` |
| PayPal | `paypal` | None |
| Polar | `polar` | `openid`, `profile`, `email` |
| Railway | `railway` | `openid`, `email`, `profile` |
| Reddit | `reddit` | `identity` |
| Roblox | `roblox` | `openid`, `profile` |
| Salesforce | `salesforce` | `openid`, `email`, `profile` |
| Slack | `slack` | `openid`, `profile`, `email` |
| Spotify | `spotify` | `user-read-email` |
| TikTok | `tiktok` | `user.info.profile` |
| Twitch | `twitch` | `user:read:email`, `openid` |
| Twitter | `twitter` | `users.read`, `tweet.read`, `offline.access`, `users.email` |
| Vercel | `vercel` | None |
| VK | `vk` | `email`, `phone` |
| WeChat | `wechat` | `snsapi_login` |
| Zoom | `zoom` | None |

## Generic OAuth (Any Provider)

```typescript
import { genericOAuth } from "better-auth/plugins"

plugins: [
  genericOAuth({
    config: [{
      providerId: "custom",
      clientId: process.env.CUSTOM_CLIENT_ID!,
      clientSecret: process.env.CUSTOM_CLIENT_SECRET!,
      authorizationUrl: "https://provider.com/oauth/authorize",
      tokenUrl: "https://provider.com/oauth/token",
      scopes: ["email", "profile"]
    }]
  })
]
```
