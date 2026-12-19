---
name: LoadingStates
description: Livewire 4 loading indicators, wire:target, lazy components and placeholders
file-type: blade
---

# Loading States

## wire:loading on an action

```blade
<form wire:submit="save">
    <input wire:model="title" type="text">

    <button
        type="submit"
        wire:loading.attr="disabled"
        wire:target="save"
    >
        <span wire:loading.remove wire:target="save">Save</span>
        <span wire:loading wire:target="save">Saving...</span>
    </button>
</form>
```

`wire:target="save"` scopes the indicator to the `save` action, so other requests do not trigger it. Several targets: `wire:target="save, delete"`. A property: `wire:target="title"`.

## Avoid flicker on fast requests

```blade
{{-- Shown only if the request takes longer than 200ms --}}
<div wire:loading.delay wire:target="search">Searching...</div>

{{-- Other thresholds (default 200ms): shortest 50, shorter 100, short 150, long 300, longer 500, longest 1000 ms --}}
<div wire:loading.delay.longer wire:target="export">Preparing export...</div>
```

## Classes and attributes

```blade
<ul wire:loading.class="opacity-50" wire:target="search">...</ul>

<button wire:click="refresh" wire:loading.attr="disabled">Refresh</button>
```

## Debounced search with an indicator

```blade
<input
    type="search"
    wire:model.live.debounce.300ms="search"
    placeholder="Search posts..."
>
<span wire:loading wire:target="search">Searching...</span>
```

## Lazy component with a placeholder

### app/Livewire/Revenue.php

```php
<?php

declare(strict_types=1);

namespace App\Livewire;

use App\Models\Transaction;
use Illuminate\Contracts\View\View;
use Livewire\Attributes\Lazy;
use Livewire\Component;

#[Lazy]
class Revenue extends Component
{
    public string $amount = '0';

    /**
     * Slow query: runs when the component becomes visible in the viewport.
     */
    public function mount(): void
    {
        $this->amount = (string) Transaction::monthToDate()->sum('amount');
    }

    /**
     * HTML (or a view) shown while the component loads.
     *
     * @param  array<string, mixed>  $params  Parameters passed to the component.
     */
    public function placeholder(array $params = []): View
    {
        return view('livewire.placeholders.skeleton', $params);
    }

    public function render(): View
    {
        return view('livewire.revenue');
    }
}
```

### resources/views/livewire/placeholders/skeleton.blade.php

```blade
<div class="animate-pulse space-y-2" aria-busy="true">
    <div class="h-4 w-1/3 rounded bg-gray-200"></div>
    <div class="h-8 w-1/2 rounded bg-gray-200"></div>
</div>
```

### Usage

```blade
{{-- Enforced by #[Lazy] on the class --}}
<livewire:revenue />

{{-- On a component without #[Lazy], lazy only for this usage --}}
<livewire:revenue lazy />

{{-- Opt out of #[Lazy] for this usage --}}
<livewire:revenue :lazy="false" />

{{-- Bundle many lazy components into one request (5+ similar components) --}}
<livewire:revenue lazy.bundle />
```

Bundling is a poor fit when the components have very different load times: a slow one blocks the fast ones.

## Load when visible

```blade
<div wire:intersect.once="loadComments">
    <div wire:loading wire:target="loadComments">Loading comments...</div>
</div>
```

## Tests

In tests a lazy component renders its placeholder. Disable lazy loading to assert the final output:

```php
use Livewire\Livewire;

it('renders the revenue component without lazy loading', function () {
    Livewire::withoutLazyLoading()
        ->test('revenue')
        ->assertSee('Revenue this month:');
});
```
