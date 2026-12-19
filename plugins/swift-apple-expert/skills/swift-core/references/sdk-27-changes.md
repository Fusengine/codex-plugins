---
name: sdk-27-changes
description: Xcode 27.0-27.2 (current release) and OS 27.0-27.2 SDK changes that break or deprecate older guidance - scene lifecycle, launch screen, Intel, deprecations, 27.1/27.2 notes - plus a clearly labelled 27.3 release candidate section
when-to-use: migrating an app to the 27 SDK, debugging a 27.x build or launch failure, choosing deployment targets, replacing a deprecated API, checking what the 27.3 RC adds
keywords: Xcode 27.2, Xcode 27.3 RC, iOS 27.2, XCUIHinge, supportsMultiSeatPurchase, scene lifecycle, launch screen, Intel, ARCHS_STANDARD, ld64, FileDocument, PreviewProvider, On Demand Resources, WKExtension, Mac Catalyst
priority: high
related: swift-6-4.md, ../../build-distribution/references/app-store.md
---

# 27 SDK Changes (current release: Xcode 27.2, OS 27.2)

Xcode 27.2 ships Swift 6.4.2 and the iOS, iPadOS, macOS, tvOS, watchOS and visionOS 27.2 SDKs; it requires macOS Tahoe 26.6 or later and runs on Apple silicon only. Xcode 27.1 carried the iOS 27.1 SDK (iPhone Duo); 27.2 aligned every platform on 27.2.

Xcode 27.3 and the OS 27.3 SDKs are a **release candidate (RC, 2026-12-07), not a final release** (https://developer.apple.com/news/releases/, read 2026-12-12); items from them are collected in the last section, never mixed with the 27.2 guidance.

Keep two things apart: the **SDK you build with** (27.2) and the **minimum deployment target** you support (your choice, often much lower). Deprecations below usually key off the SDK or off the deployment target, as stated.

Sources: Xcode 27 / 27.1 / 27.2 and iOS, macOS, tvOS, watchOS, visionOS 27 / 27.2 release notes on https://developer.apple.com/documentation/xcode-release-notes and https://developer.apple.com/documentation/ios-ipados-release-notes (each platform has its own `*-release-notes` collection).

## Breaking for apps built with the 27 SDK

| Change | Action |
|--------|--------|
| **Scene-based life cycle is mandatory** (iOS, iPadOS, tvOS, visionOS): apps built with the latest SDK that still use the app-delegate-only life cycle fail to launch | SwiftUI `App` is already scene-based. UIKit apps: adopt `UIScene` / `UISceneDelegate`, move window setup out of `application(_:didFinishLaunchingWithOptions:)`. Guide: https://developer.apple.com/documentation/uikit/transitioning-to-the-uikit-scene-based-life-cycle |
| **Launch screen required** for iOS/iPadOS apps built with the 27.0 SDK: `Info.plist` needs `UILaunchStoryboardName`, `UILaunchStoryboards`, `UILaunchScreen` or `UILaunchScreens`; apps without one are rejected once the App Store accepts 27 SDK builds | Add `UILaunchScreen` (see build-distribution/app-icons.md) |
| **Intel**: `ARCHS_STANDARD` no longer includes `x86_64` when `MACOSX_DEPLOYMENT_TARGET` or `DRIVERKIT_DEPLOYMENT_TARGET` >= 27.0; the macOS 27 SDK still back-deploys Universal apps to macOS 12+ | Add `x86_64` to `ARCHS` explicitly if you ship Universal. All Intel software is incompatible with macOS 28 (except legacy games) |
| **ld64 removed**, `-ld_classic` unsupported | Remove the flag from build settings and scripts |
| `@State` is now a macro (back-deploys to iOS 17-aligned OSes): initial value expression evaluated once | See swiftui-core/state-management.md; do not give an initial value and assign in `init`; no composing with other wrappers |
| UIKit (27.1+): default `layoutMargins` of a `UIView` are zero; view controllers still give their root view `systemMinimumLayoutMargins` | To inherit them in a subview set `preservesSuperviewLayoutMargins = true` |
| External displays (27 SDK): `windowExternalDisplayNonInteractive` scenes are no longer offered automatically | UIKit: `UIViewController.registerSceneAccessory(_:)` with `UISceneAccessory.externalNonInteractive`; SwiftUI: `.sceneAccessory` with `ExternalNonInteractiveAccessory` |
| Stricter system TLS (27.0 OSes) for MDM, DDM, ADE, profile / app install, software update processes | Servers need TLS 1.2 at minimum plus Apple's listed requirements ("Prepare your network environment for stricter security requirements"); relevant to enterprise backends |

## Deprecated or removed

| Deprecated / removed | Replacement |
|----------------------|-------------|
| On Demand Resources, `NSBundleResourceRequest` (iOS, tvOS, visionOS) | Background Assets |
| `FileDocument` / `ReferenceFileDocument` (SwiftUI) | `ReadableDocument` (read-only) or `Document` (read and write), iOS 27+ |
| `PreviewProvider` and its modifiers | `#Preview` macro (already mandatory in solid-swift) |
| `canOpenURL:` | Attempt `open(_:)` and handle failure; prefer universal links |
| `WKExtension`, `WKExtensionDelegate` (watchOS; when minimum deployment >= 9.2) | SwiftUI `App` life cycle, or `WKApplication` / `WKApplicationDelegate` (verify on developer.apple.com before migrating) |
| `.squareBorder` / `.roundedBorder` text field styles (soft deprecated) | `.bordered` style, `textInputBorderShape(_:)` |
| UIApplication status-bar accessors (`statusBarFrame`, ...) | Scene-based APIs (`UIWindowScene.statusBarManager`) |
| `DVDPlayback` framework (removed from macOS 27 SDK) | None |

## 27.1 and 27.2 specifics

- **Deployment target pitfall (Xcode 27.2)**: the macOS, watchOS, tvOS and visionOS SDKs wrongly list 27.1 as a valid deployment target (release note 187160501). Use 27.0 or 27.2, never 27.1, for those platforms. Mac Catalyst 27.1/27.2 deployment targets may not see newly introduced API.
- **Mac Catalyst + iOS 27.1 API**: code using iOS 27.1-only APIs fails to compile for Mac Catalyst. Isolate with `#if !targetEnvironment(macCatalyst)` or set a Mac Catalyst 27.0 minimum deployment.
- **iOS 27.2 ATT**: `AppTrackingTransparency` supports an alternative expanded prompt and yearly re-prompting for EU users; the alternative prompt is required for France, Germany, Italy, Poland and Romania. API: `ATTrackingManager.requestTrackingAuthorization(preferExpandedInterface:additionalInformationAction:completionHandler:)`, introduced in iOS, iPadOS and Mac Catalyst 27.2 (symbol page `apptrackingtransparency/attrackingmanager/requesttrackingauthorization(preferexpandedinterface:additionalinformationaction:completionhandler:)`, read 2026-12-12; the signature was confirmed there after the beta rename).
- **Xcode 27.2 JSON project format**: opt-in (File inspector), more merge-friendly and easier for agents to edit; such projects still open in earlier Xcode 27 releases. Convert only when every contributor is on Xcode 27.x.
- **iPhone Duo** (27.1 SDK): the Duo simulator runtime lacked StandBy and most app extensions in 27.1; 27.2 Device Hub adds StandBy in iPhone Duo. The 27.1 known issue that a `CameraCaptureAccessory` app could use both displays without an active capture session (190155353) is **fixed in Xcode 27.2** (Xcode 27.2 release notes, Simulator > Resolved Issues, https://developer.apple.com/documentation/xcode-release-notes/xcode-27_2-release-notes, read 2026-11-13). `ArrangementView` is available from 27.1 on every platform (see swiftui-core/hig-iphone-duo.md).
- **Device Hub** (27.2): pinch/rotate via Sidecar or MacBook with Touch, input to iOS 17 simulators, Secure keyboard entry; CarPlay needs a USB-connected device. Previews: the RenderPreview MCP tool now returns render destinations and accepts one.
- **StoreKit testing**: `SKTestSession.clearTransactions()` resets intro-offer eligibility, storefront/locale changes propagate through `Storefront.updates`, `dialogsDisabled` is honored (fixed in 27.2). On 27.2, purchasing a subscription bundle member still allows unbundling instead of throwing (known issue); fixed in the 27.3 RC (see below).
- **Simulator**: cloning a 27.2 runtime device can fail on file permissions; delete the `*.sb-????????-??????` files under the source device's `data` directory (workaround in the iOS 27.2 notes).
- **Testing (Xcode 27)**: `XCUIVoiceOverService` drives VoiceOver from UI tests (focus, spoken output, navigation); a failed XCTest assertion inside a Swift Testing test (or vice versa) surfaces as a runtime-issue warning, controlled by the test plan's interoperability setting.
- **Icon Composer 2.0** (Xcode 27): preview new sharper rendering (refractivity, outside specular, deeper shadows) for the 2027 OSes; one icon can serve both design generations.
- **App Store upload minimum is still Xcode 26 / SDK 26, iOS 13 target** (https://developer.apple.com/support/upcoming-requirements/, re-read 2026-12-12; the page lists no 2027 entry yet). Building with Xcode 27.2 is allowed, and the 27 SDK requirements above apply when you do. From April 2027 the 27 SDK becomes the minimum (https://developer.apple.com/app-store/submitting/, read 2026-12-12; details in build-distribution/references/app-store.md). App Store Connect has accepted uploads built with Xcode 27.2 since 2026-10-30 and with the Xcode 27.3 RC since 2026-12-07 (App Store Connect release notes, https://developer.apple.com/help/app-store-connect/release-notes/).

## Xcode 27.3 / OS 27.3 (RC since 2026-12-07, not yet a final release)

> **Release candidate.** Xcode 27.3 RC (27C47) includes Swift 6.4 and the 27.3 SDKs for iOS, iPadOS, tvOS, watchOS, macOS and visionOS; it requires macOS Tahoe 26.6 or later. The OS 27.3 betas ran until beta 3 on 2026-11-30 and the RC followed on 2026-12-07 (https://developer.apple.com/news/releases/, read 2026-12-12); Apple's notes still title it "RC", so details can change before the final release. Keep shipping on 27.2 until 27.3 is final; use this list to plan.

Sources (re-read 2026-12-12; the RC notes replace the beta notes read 2026-11-13): https://developer.apple.com/documentation/xcode-release-notes/xcode-27_3-release-notes and the 27.3 RC notes of each platform, for example https://developer.apple.com/documentation/ios-ipados-release-notes/ios-ipados-27_3-release-notes. The 27.3 symbol pages no longer carry a beta flag (checked 2026-12-12), but an `introducedAt` of 27.3 still means the OS is unreleased.

| RC item | Detail |
|---------|--------|
| Device Hub drag and drop | Drop an `.app` or `.ipa` on a device to install it, drop a link to open it; on iOS simulators any other file is saved to the Files app. Option-drag simulates a two-finger touch on iPhone and iPad. Via Sidecar or a Mac with Touch only two touches reach the device (three or more are a macOS system gesture). CarPlay still needs a USB-connected device. |
| Swift Testing UI tests | Xcode supports UI tests written with Swift Testing and `XCUIAutomation` (95593221). See testing.md. |
| `XCUIHinge` | `XCUIDevice.hinge` returns `XCUIHinge?`; `angle` is settable to fold the iPhone Duo (187479559). See testing.md. |
| GitHub Copilot | Available in the coding assistant (185837709). Known issue: plug-ins installed in a directory path that contains spaces can trigger hook errors (193328250); install them in a path without spaces. See mcp-tools/references/xcode-agents.md. |
| RenderPreview MCP tool | Snapshot filenames and metadata include applied overrides; interactive delayed snapshots for macOS previews; child and multi-select variants (iPhone Duo "Inner Display Partially Open", widget sizes); simple URL-style file names. The canvas device picker gains an iPhone Duo category and previews render correctly on iPhone Duo. |
| String Catalog tools for agents | Agents can add and remove strings, change state and reference strings by Swift symbol, as the String Catalog editor does (184511781); a new Xcode skill helps agents write localizable code and find localization problems (184951217); `xcstringstool sync` keeps the IDE key order. |
| `Product.supportsMultiSeatPurchase` | StoreKit multiseat subscriptions (Group Purchases require Xcode 27.3 or later); `Bool` on `Product` and `AdvancedCommerceProduct`, reflects the App Store Connect setting (https://developer.apple.com/documentation/storekit/product/supportsmultiseatpurchase, platforms 27.3). **RC API change**: the invitation and data-sharing-consent APIs now take the subscription's **original transaction ID** instead of the subscription group ID: `AppStore.presentMultiSeatInvitationSheet(from:originalTransactionID:)`, `AppStore.presentMultiSeatDataSharingConsentSheet(from:originalTransactionID:)`, `Product.SubscriptionInfo.multiSeatDataSharingConsentEligibility(originalTransactionID:)` and the SwiftUI `multiSeatInvitationSheet(isPresented:originalTransactionID:onCompletion:)` / `multiSeatDataSharingConsentSheet(isPresented:originalTransactionID:onCompletion:)`; the instance property `multiSeatDataSharingConsentEligibility` is gone. Recompile with the latest SDK to avoid a missing-symbol crash (iOS 27.3 RC note 191322945). Apple's article "Supporting multiseat purchases in your app" still shows the older `subscriptionGroupID` forms on 2026-12-12: trust the symbol pages and the release note. |
| StoreKit Testing | Fixed: a purchase of a subscription-bundle member no longer lets the user unbundle (186018916), closing the 27.2 known issue above. Fixed in the RC (it was a known issue in the beta): the first launch of an app that uses `SKTestSession` could hang some StoreKit Test API calls (186670057). |
| Xcode distribution | Xcode ships as an Apple Encrypted Archive (`.aea`), extracted from the command line with `archiveutil extractXcodeAEA`; 27.3 is the last release available as `.xip` (111337953). Matters for CI images that unpack Xcode. |
| Instruments | The View Body and View Properties instruments are no longer included: profile SwiftUI apps with the SwiftUI instrument (iOS 26 and later targets) (188227249). New `xctrace` abilities: `xctrace triage` (hang report), exporting call trees and cost-annotated source as text or Markdown, `xctrace show --object-graph` (SwiftUI Cause & Effect graph, Swift Tasks forest), `--recording-options` for Allocations, Leaks and VM Tracker. |
| SwiftUI | In apps built with the iOS 26 SDK, `ScrollEdgeEffectStyle.soft` rendered a fully transparent edge above a `safeAreaBar(edge:)` on iOS 27; on iOS 27.3 and later these apps get the iOS 27 soft edge effect (188312290). |
| App Intents and Siri AI | The Video schema domain is available for Siri AI on tvOS, iOS, macOS and visionOS (189805051). The Siri AI Developer Preview runs on Apple Intelligence devices with 27.3 or later when you build with Xcode (development profile) or distribute to internal TestFlight testers; it is unavailable in external TestFlight and App Store builds, and the API can change (193355863). |
| macOS privacy | macOS 27.3 splits Device Control and Data Access into two settings, System & App Protection Override and Accessibility, grants permissions by picking the requesting app from one list, guides users to allow only specific apps (System & App Protection Override) or specific folders (Full Disk Access), lets users set apps to ask every time, and shows a transparency indicator when an app controls another app through System & App Protection Override. Existing grants stay in effect; apps for disk backup or assistive technology can request entitlements for the previous experience on new installs (https://developer.apple.com/news/?id=oqng0zjk, 2026-11-16). Onboard users for limited access. |
| Rosetta | macOS notifies users when an audio plug-in or print dialog extension that needs Rosetta runs, and lists them in the Intel-based apps list; ship Apple silicon builds (180686443). |
| Core Image | `CIRAWFilter` relies on resources that are not in the OS: download them with `CIRAWFilter.downloadResources(timeout:completionHandler:)` (instance, 27.0) or the class method `CIRAWFilter.downloadAllResources(timeout:completionHandler:)` (27.2); both return a `Progress` (190766743; signatures on the Apple JSON pages, read 2026-12-12). |
| Network extensions | `NEURLFilter` and Live Caller ID Lookup need a PIR shard count that is a power of two (NEURLFilter also at most 65,536); `NEURLFilter` drops user tiers and expects `PIRServerURL` and `PrivacyPassIssuerURL` in an `NSPIRConfiguration` dictionary in the app's Info.plist (runtime-only values are deprecated). Enterprise and network-security apps only. |
