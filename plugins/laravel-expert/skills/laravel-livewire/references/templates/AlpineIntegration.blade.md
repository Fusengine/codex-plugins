---
name: AlpineIntegration
description: Alpine.js inside Livewire 4 components ($wire, entangle, events, @script)
file-type: blade
---

# Alpine.js Integration

Livewire 4 ships Alpine, so no separate install is needed. Prefer `$wire` to read and write component state. `$wire.entangle()` creates duplicate state and is kept for backwards compatibility only; do not use the deprecated `@entangle` Blade directive.

## app/Livewire/EditPost.php

```php
<?php

declare(strict_types=1);

namespace App\Livewire;

use App\Models\Post;
use Illuminate\Contracts\View\View;
use Livewire\Attributes\Locked;
use Livewire\Attributes\On;
use Livewire\Component;

class EditPost extends Component
{
    #[Locked]
    public int $postId;

    public string $title = '';

    public bool $showPreview = false;

    /**
     * Load the post into the component.
     */
    public function mount(Post $post): void
    {
        $this->postId = $post->id;
        $this->title = $post->title;
    }

    /**
     * Persist the title.
     */
    public function save(): void
    {
        $post = Post::findOrFail($this->postId);

        $this->authorize('update', $post);

        $post->update(['title' => $this->title]);

        $this->dispatch('post-saved', id: $post->id);
    }

    /**
     * Listen for an event dispatched by another component.
     */
    #[On('post-published')]
    public function refreshAfterPublish(): void
    {
        $this->showPreview = false;
    }

    public function render(): View
    {
        return view('livewire.edit-post');
    }
}
```

## resources/views/livewire/edit-post.blade.php

```blade
<form wire:submit="save">
    {{-- Read a property from Alpine (no network request) --}}
    <input wire:model="title" type="text" x-on:blur="$wire.save()">
    <small>Characters: <span x-text="$wire.title.length"></span></small>

    {{-- Mutate a property from Alpine --}}
    <button type="button" x-on:click="$wire.title = ''">Clear</button>

    {{-- Toggle a boolean property --}}
    <button type="button" x-on:click="$wire.showPreview = ! $wire.showPreview">
        Toggle preview
    </button>

    <div x-show="$wire.showPreview" x-cloak>
        <h2 x-text="$wire.title"></h2>
    </div>

    {{-- Call an action and await the result --}}
    <button type="button" x-on:click="await $wire.save(); $dispatch('saved-toast')">
        Save and notify
    </button>

    <button type="submit">Save</button>
</form>
```

## Entangle (rare cases only)

Use it only when Alpine needs its own local copy that must stay in sync with a Livewire property.

```blade
{{-- Deferred: pushed to Livewire with the next request --}}
<div x-data="{ open: $wire.entangle('showPreview') }">
    <button type="button" x-on:click="open = ! open">Preview</button>
    <div x-show="open">...</div>
</div>

{{-- Live: every Alpine change sends a request immediately --}}
<div x-data="{ open: $wire.entangle('showPreview').live }">...</div>
```

## Events, watchers and component JavaScript

```blade
@script
<script>
    // Runs once when the component initialises; $wire is available here.
    $wire.$watch('title', (value, old) => {
        console.log(`title changed: ${old} -> ${value}`);
    });

    $wire.$on('post-saved', ({ id }) => {
        console.log(`post ${id} saved`);
    });
</script>
@endscript
```

Dispatch a Livewire event from Alpine:

```blade
<button type="button" x-on:click="$wire.$dispatch('post-published', { id: {{ $postId }} })">
    Publish
</button>
```

## Passing PHP values into Alpine

Use `@js` to render a PHP value as a JavaScript literal.

```blade
<div x-data="{ tags: @js($tags) }">
    <template x-for="tag in tags" :key="tag">
        <span x-text="tag"></span>
    </template>
</div>
```

## Rules

| Do | Do not |
|----|--------|
| Read and write state through `$wire` | Duplicate state with `entangle` by default |
| Call `$this->authorize()` in the PHP action | Trust a value changed from Alpine |
| Keep `#[Locked]` on IDs Alpine must not change | Put IDs in Alpine state and send them back |
| Use `@js()` to pass PHP data | Echo raw JSON inside attributes |
