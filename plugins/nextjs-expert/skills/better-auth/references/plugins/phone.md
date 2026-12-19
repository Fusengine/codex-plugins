---
name: phone
description: Phone number authentication with SMS verification
when-to-use: phone verification, sms otp, phone-based authentication
keywords: phone, SMS, OTP, phone authentication, verification
priority: low
requires: server-config.md
related: plugins/email-otp.md
---

# Better Auth Phone Number Plugin

## When to Use

- Phone-first authentication (emerging markets)
- SMS verification as second factor
- Users without email addresses
- Delivery/logistics applications

## Installation

```typescript
// modules/auth/src/services/auth.ts
import { betterAuth } from "better-auth"
import { phoneNumber } from "better-auth/plugins"
import twilio from "twilio"

const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN)

export const auth = betterAuth({
  plugins: [
    phoneNumber({
      sendOTP: async ({ phoneNumber, code }) => {
        // Use Twilio, AWS SNS, etc.
        await client.messages.create({
          body: `Your code is: ${code}`,
          to: phoneNumber,
          from: process.env.TWILIO_PHONE_NUMBER
        })
      }
    })
  ]
})
```

## Client Setup

```typescript
import { createAuthClient } from "better-auth/react"
import { phoneNumberClient } from "better-auth/client/plugins"

export const authClient = createAuthClient({
  plugins: [phoneNumberClient()]
})
```

## Usage

### Send OTP
```typescript
const { phoneNumber } = authClient

await phoneNumber.sendOtp({
  phoneNumber: "+1234567890"
})
```

### Verify OTP
```typescript
const result = await phoneNumber.verify({
  phoneNumber: "+1234567890",
  code: "123456"
})
```

### Sign In with Phone Number
```typescript
await authClient.signIn.phoneNumber({
  phoneNumber: "+1234567890",
  password: "password123"
})
```

## Configuration

```typescript
phoneNumber({
  sendOTP: async ({ phoneNumber, code }) => {
    await sendSms(phoneNumber, `Your code is: ${code}`)
  },
  otpLength: 6,          // Default: 6
  expiresIn: 300,        // Seconds (default: 5 min)
  allowedAttempts: 3,    // Wrong codes before the OTP is invalidated
  requireVerification: true,   // Unverified numbers cannot sign in (false lets a number nobody proved sign in)
  signUpOnVerification: {      // Create the user when the OTP is verified
    getTempEmail: (phoneNumber) => `${phoneNumber}@phone.yourapp.com`
  }
})
```

## Twilio Integration

```bash
bun add twilio
```

```typescript
import twilio from "twilio"

const client = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
)

phoneNumber({
  sendOTP: async ({ phoneNumber, code }) => {
    await client.messages.create({
      body: `Your verification code: ${code}`,
      to: phoneNumber,
      from: process.env.TWILIO_PHONE_NUMBER
    })
  }
})
```

## Environment Variables

```bash
TWILIO_ACCOUNT_SID=ACxxxxxxxx
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_PHONE_NUMBER=+1234567890
```
