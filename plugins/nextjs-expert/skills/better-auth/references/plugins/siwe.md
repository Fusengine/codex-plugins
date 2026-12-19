---
name: siwe
description: Sign-In with Ethereum for Web3 authentication
when-to-use: web3, blockchain, ethereum wallets, crypto auth
keywords: SIWE, Ethereum, Web3, blockchain, wallet auth
priority: low
requires: server-config.md
related: plugins/overview.md
---

# Better Auth SIWE Plugin

## When to Use

- Web3/dApp authentication
- Crypto-native user base
- Wallet-based identity
- NFT/token-gated access

## Overview
Sign-In with Ethereum (ERC-4361) - Web3 wallet authentication. The plugin leaves nonce generation and signature verification to you, so it works with any Ethereum library. The examples use viem.

## Installation

```bash
bun add viem
```

```typescript
import { betterAuth } from "better-auth"
import { siwe } from "better-auth/plugins"
import { generateRandomString } from "better-auth/crypto"
import { createPublicClient, http } from "viem"
import { mainnet } from "viem/chains"

const publicClient = createPublicClient({ chain: mainnet, transport: http() })

export const auth = betterAuth({
  plugins: [
    siwe({
      domain: "yourapp.com",           // Required: must match the domain in the signed message
      emailDomainName: "yourapp.com",  // Optional: domain of the wallet-derived email
      anonymous: false,                // Optional (default true): false requires an email on verify
      getNonce: async () => generateRandomString(32, "a-z", "A-Z", "0-9"),
      verifyMessage: async ({ message, signature, address, chainId }) => {
        if (chainId !== mainnet.id) return false
        return publicClient.verifyMessage({
          address: address as `0x${string}`,
          message,
          signature: signature as `0x${string}`
        })
      }
    })
  ]
})
```

`domain`, `getNonce` and `verifyMessage` are required. The nonce must be 8 to 250 alphanumeric characters. The plugin itself checks the nonce, domain, address, chain id and time bounds before it creates the session.

## Client Setup

```typescript
import { createAuthClient } from "better-auth/react"
import { siweClient } from "better-auth/client/plugins"

export const authClient = createAuthClient({
  plugins: [siweClient()]
})
```

## Sign In Flow

```typescript
import { createWalletClient, custom, type EIP1193Provider } from "viem"
import { mainnet } from "viem/chains"
import { createSiweMessage } from "viem/siwe"

// The browser wallet injects `window.ethereum`; TypeScript does not know it
const wallet = () => (window as unknown as { ethereum: EIP1193Provider }).ethereum

export async function signInWithEthereum() {
  const walletClient = createWalletClient({
    chain: mainnet,
    transport: custom(wallet())
  })
  const [address] = await walletClient.requestAddresses()

  // 1. Get nonce (not bound to an address or chain)
  const { data } = await authClient.siwe.nonce()
  if (!data) return

  // 2. Create the ERC-4361 message; the chain id lives in the message
  const message = createSiweMessage({
    address,
    chainId: mainnet.id,
    domain: window.location.host,
    nonce: data.nonce,
    uri: window.location.origin,
    version: "1",
    statement: "Sign in to YourApp"
  })

  // 3. Sign message
  const signature = await walletClient.signMessage({ account: address, message })

  // 4. Verify and sign in
  await authClient.siwe.verify({ message, signature })
  // add `email` when the server uses `anonymous: false`
}
```

The client has no `getNonce`, `createMessage` or `linkWallet` method: build the message with your Ethereum library.

## React Hook Example

```typescript
import { createWalletClient, custom, type EIP1193Provider } from "viem"
import { mainnet } from "viem/chains"

function WalletLogin() {
  async function handleConnect() {
    const provider = (window as unknown as { ethereum: EIP1193Provider }).ethereum
    const walletClient = createWalletClient({ chain: mainnet, transport: custom(provider) })
    const [address] = await walletClient.requestAddresses()
    const { data } = await authClient.siwe.nonce()
    // ... create the message, sign it and call authClient.siwe.verify
  }

  return <button onClick={handleConnect}>Connect Wallet</button>
}
```

## Configuration

```typescript
siwe({
  domain: "yourapp.com",
  getNonce: async () => generateRandomString(32, "a-z", "A-Z", "0-9"),
  verifyMessage: async (args) => verifyWithYourLibrary(args),
  ensLookup: async ({ walletAddress }) => ({
    name: "user.eth",
    avatar: "https://example.com/avatar.png"
  })
})
```

`statement`, `expirationTime`, `notBefore` and `requestId` are properties of the message you sign, not plugin options.
