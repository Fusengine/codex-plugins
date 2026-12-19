# Template: Win-Back Series

Copy to `marketing/campaigns/<campaign>/emails/win-back.md`. For people who bought or clicked, then went silent, and who may still be written to. Rules of the flow: [flows.md](../flows.md).

```markdown
# Win-back

Starts when: no purchase and no click for <twice the usual time>: <n> days, <measured | assumed>
Never: unsubscribed, complaint in progress, bought in a shop since (if known)
Stops when: click, purchase, reply
After the last message: removed from sendings

## 1. Purpose: news, without reproach
Subject:
Preview:

<What has changed since their last visit, in one concrete fact.>
[<Button>]
<First name>

## 2. A week later - purpose: understand
Subject:
Preview:

<One question, three answers to click: "not the right moment", "something went wrong", "I have what I need".>
<"Something went wrong" opens a reply read by a person.>

## 3. Ten days later - purpose: close properly
Subject:
Preview:

<We will stop writing to you. One click to stay, nothing to do to leave.>
[<Button: I want to keep receiving it>]
```

## Example of message 3 (invented)

```text
Subject: We'll stop here, unless you say otherwise
Preview: One click to stay, nothing to do to leave.

Hello,

We haven't seen you for a year, and we don't want to fill your mailbox.
Without a sign from you, this is our last message.

[I'm staying]

And if you ever want to get your hands dirty again, the door is at 12 Example Street.

Tom, Example Pottery
Unsubscribe now
```

- Say "last message" only if it is true: the removal must be set up in the tool.
- A discount, if any, goes in message 1 or not at all, after computing its cost. People who come back only for it will leave again.
- Count those who buy, and those who leave: a shorter list is also a result.
