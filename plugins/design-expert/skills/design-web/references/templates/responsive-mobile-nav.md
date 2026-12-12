---
name: responsive-mobile-nav
description: "Responsive mobile navigation recipes — bottom tab bar, hamburger drawer, and breakpoint transforms for marketing/web nav."
---

# Responsive Mobile Navigation Patterns

## Pattern 1 — Bottom Tab Bar (iOS/Android style)

```tsx
// Best for: 3-5 primary destinations, app-like feel
<nav className="
  fixed bottom-0 inset-x-0
  h-16 bg-card border-t border-border
  flex items-center justify-around
  safe-area-inset-bottom
  md:hidden
">
  {tabs.map(tab => (
    <Link key={tab.href} href={tab.href}
      className="flex flex-col items-center gap-1 px-4 py-2 text-muted-foreground
        aria-[current=page]:text-primary">
      <tab.Icon className="h-5 w-5" />
      <span className="text-xs font-medium">{tab.label}</span>
    </Link>
  ))}
</nav>
```

## Pattern 2 — Hamburger + Drawer

```tsx
// Best for: 6+ destinations, content-heavy sites
function MobileDrawer() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)} className="lg:hidden p-2">
        <Menu className="h-6 w-6" />
      </button>

      {/* Overlay */}
      {open && (
        <div className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setOpen(false)} />
      )}

      {/* Drawer */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-72 bg-card border-r border-border
        transform transition-transform duration-300 lg:hidden
        ${open ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="flex items-center justify-between p-4 border-b">
          <Logo />
          <button onClick={() => setOpen(false)}>
            <X className="h-5 w-5" />
          </button>
        </div>
        <DrawerNav onNavigate={() => setOpen(false)} />
      </aside>
    </>
  );
}
```

## Pattern 3 — Collapsible Header Nav

```html
<!-- Best for: marketing sites. One row on mobile, works without JS. -->
<header class="bar">
  <a href="/">Logo</a>
  <nav class="desktop">…links</nav><a class="cta desktop" href="#">CTA</a>
  <details class="mobile"><summary>Menu</summary>
    <nav>…links <a class="cta" href="#">CTA</a></nav></details>
</header>
<!-- @media (max-width:740px){.desktop{display:none}} @media (min-width:741px){.mobile{display:none}}
     summary ≥44px, :focus-visible ring, no wrap; panel absolute under the bar -->
```

## Safe Area (notch/home indicator)

```css
/* Add to global CSS for iOS safe areas */
.safe-area-inset-bottom {
  padding-bottom: env(safe-area-inset-bottom);
}
```

## Rules
- Bottom tab: max 5 items, always show label
- Drawer: include close button + overlay tap to close
- Touch targets: minimum 44x44px for all tap areas
- Active state must be visually clear (color + optionally bold)
