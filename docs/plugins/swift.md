# fuse-swift-apple-expert

Expert Swift 6 and SwiftUI for all Apple platforms.

## Agents

| Agent | Description |
|-------|-------------|
| `swift-expert` | Complete Swift/SwiftUI development, with a build, test, sniper and HIG verification gate |

## Skills

| Skill | Description |
|-------|-------------|
| `swiftui-core` | Views, navigation, SwiftData 27, WebView, App Intents, WidgetKit/ActivityKit, state, HIG |
| `swift-core` | Swift Testing, Swift 6.2 concurrency defaults, Swift 6.4, architecture, i18n, performance, Xcode/OS 27 SDK changes (27.3 is an RC) |
| `build-distribution` | Code signing, TestFlight, App Store, app icons, CI, 2027 deadlines (Developer ID G2, age ratings, SDK 27) |
| `ios` | iPhone apps, simulator/device testing |
| `ipados` | iPad apps, split views, multitasking, menu bar, toolbars |
| `macos` | Mac apps, menu bar, toolbars, touch on Mac, notarized distribution |
| `watchos` | Apple Watch apps, complications, HealthKit |
| `tvos` | Apple TV apps, focus navigation |
| `visionos` | Vision Pro apps, RealityKit 27, ARKit, spatial web |
| `apple-intelligence` | Foundation Models, Writing Tools, Genmoji, Image Playground, Visual Intelligence |
| `apple-frameworks` | Passkeys, MapKit, CloudKit, Core Data, TipKit, background tasks, App Attest, CarPlay, Chart3D |
| `graphics-games` | Metal 4, MetalFX, GameKit, Game Controller, Game Porting Toolkit 4 |
| `media-vision` | AVFoundation, Now Playing, PhotoKit, Vision, Speech, Core ML, Core Location |
| `mcp-tools` | XcodeBuildMCP, Apple Docs MCP, Xcode 27 agents and `xcrun mcpbridge` |
| `solid-swift` | SOLID principles |

## MCP Servers

- Context7 (documentation)
- Exa (web search)
- Sequential Thinking
- XcodeBuildMCP (build automation)
- Apple Docs (WWDC, documentation)

## SOLID Rules

- Files respect `FUSE_SOLID_MAX_LINES` (the hook's ceiling; same ceiling for Views)
- Protocols in `Protocols/` (`Features/[Feature]/Protocols/` or `Core/Protocols/`)
- `@MainActor` on ViewModels
- Sendable compliance
