---
name: deliverability
description: What Gmail, Yahoo and Outlook require from senders, how to check a domain without touching it, what to do when e-mails land in spam, and how to start with a new domain
when-to-use: E-mails in spam, refused messages, a new tool or domain, or a sending of thousands of messages
---

# Arriving in the Inbox

Verified: 2026-12-12 | Refresh: 90d | Sources: https://support.google.com/mail/answer/81126, https://support.google.com/a/answer/14229414, https://senders.yahooinc.com/best-practices/, https://support.microsoft.com/en-us/outlook/fix-ndr-error-550-5-7-515-in-outlook-com, https://sendersupport.olc.protection.outlook.com/pm/policies.aspx

## Requirements

| | Gmail | Yahoo | Outlook.com, Hotmail |
|---|---|---|---|
| Everyone | SPF or DKIM; matching forward and reverse DNS; encrypted transport (TLS); complaints under 0.3% | SPF or DKIM; forward and reverse DNS; complaints under 0.3% | Strongly advised: SPF, DKIM, DMARC |
| Large senders | 5,000 a day to Gmail addresses: SPF **and** DKIM, DMARC (`p=none` is enough), sender domain aligned, one-click unsubscribe | No figure on the page: same list | 5,000 a day to these addresses: SPF, DKIM and DMARC must pass; otherwise spam, or refusal `550 5.7.515` |
| Unsubscribe requests | Within 48 hours | Within 2 days | Easy to find and use |

Gmail counts all the subdomains together, and a domain that has reached 5,000 in a day once is a large sender for good. Do everything in the large-sender column from the start: it costs nothing more, and it protects the name against impersonation.

One-click unsubscribe is a pair of headers added by the e-mail tool, as well as the visible link:

```text
List-Unsubscribe-Post: List-Unsubscribe=One-Click
List-Unsubscribe: <https://example.com/unsubscribe/abc>
```

## Check a domain, read-only

```bash
dig +short TXT example.com | grep -i spf1
dig +short TXT _dmarc.example.com
dig +short TXT <selector>._domainkey.example.com    # the selector is given by the e-mail tool
```

| Result | Meaning |
|---|---|
| Two SPF lines | An error: only one is allowed. Merge them |
| SPF without the e-mail tool | Its messages are not recognised |
| No DMARC line | Add one: `v=DMARC1; p=none; rua=mailto:<address that receives the reports>` |
| DKIM empty | Not activated, or wrong selector |

Best proof: ask the user to send a campaign test to a Gmail address, then "Show original": SPF, DKIM and DMARC must read "PASS", with the business's own domain.

The agent does not change the domain's settings. Give the exact lines to the user or to whoever manages the domain. A move of DMARC to `quarantine` or `reject` can block invoices sent by a forgotten tool: read the reports for some weeks first.

## In spam: look in this order

1. **Authentication** passes? (above)
2. **Complaints**: Google Postmaster Tools for Gmail. Above 0.3%, stop sendings except to those who clicked or bought recently. Aim much lower: it is a limit, not a goal.
3. **What changed?** New source of addresses, larger sending, new tool, new domain. Go back on that change.
4. **List**: old or dead addresses ([list-consent.md](list-consent.md)).
5. **Message**: links to a domain that is not yours, shortened links, a single large image, hidden text, misleading subject.

One thing at a time, with a date. A domain's reputation comes back over weeks, not days; changing the domain to escape a bad reputation starts the problem again.

## New domain or new tool

- Send campaigns from a subdomain (`news.example.com`), and keep invoices and confirmations apart: Yahoo advises separating the kinds of messages.
- Begin with the people who bought or clicked most recently, in small numbers, then increase while refusals and complaints stay low. No official schedule was found: the tool's own advice is the starting point.
- No large sending the week before the important date.
