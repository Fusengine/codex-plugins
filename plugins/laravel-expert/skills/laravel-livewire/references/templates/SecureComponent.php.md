---
name: SecureComponent
description: Secure Livewire 4 component (locked IDs, authorization, rate limiting, protected methods)
file-type: php
---

# Secure Livewire Component

Every public property and public method of a component can be reached from the browser. Treat them like request input.

## app/Livewire/ShowPost.php

```php
<?php

declare(strict_types=1);

namespace App\Livewire;

use App\Models\Post;
use Illuminate\Contracts\View\View;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\RateLimiter;
use Livewire\Attributes\Locked;
use Livewire\Component;

class ShowPost extends Component
{
    /**
     * Locked: the browser cannot change it. A tampered value throws.
     */
    #[Locked]
    public int $postId;

    public string $title = '';

    /**
     * Load the post and check the viewer may see it.
     */
    public function mount(Post $post): void
    {
        $this->authorize('view', $post);

        $this->postId = $post->id;
        $this->title = $post->title;
    }

    /**
     * Update the title: authorize, rate limit, then validate.
     */
    public function save(): void
    {
        // Authorize against the stored record, never against client input.
        $post = Post::findOrFail($this->postId);
        $this->authorize('update', $post);

        $key = 'update-post:'.Auth::id();

        if (RateLimiter::tooManyAttempts($key, maxAttempts: 10)) {
            $this->addError('title', 'Too many attempts. Try again in '.RateLimiter::availableIn($key).' seconds.');

            return;
        }

        RateLimiter::hit($key, decaySeconds: 60);

        $validated = $this->validate([
            'title' => ['required', 'string', 'min:5', 'max:255'],
        ]);

        $post->update($validated);
    }

    /**
     * Destructive action: authorize on every call, even if the button is hidden.
     */
    public function delete(): void
    {
        $post = Post::findOrFail($this->postId);

        $this->authorize('delete', $post);

        $post->delete();

        $this->redirectRoute('posts.index', navigate: true);
    }

    /**
     * Not callable from the browser: only public methods are exposed.
     */
    protected function recordAudit(Post $post, string $action): void
    {
        logger()->info('post.'.$action, ['post' => $post->id, 'user' => Auth::id()]);
    }

    public function render(): View
    {
        return view('livewire.show-post');
    }
}
```

## Policy used by the component

```php
<?php

declare(strict_types=1);

namespace App\Policies;

use App\Models\Post;
use App\Models\User;

final class PostPolicy
{
    public function view(?User $user, Post $post): bool
    {
        return $post->published_at !== null || $user?->id === $post->user_id;
    }

    public function update(User $user, Post $post): bool
    {
        return $user->id === $post->user_id;
    }

    public function delete(User $user, Post $post): bool
    {
        return $user->id === $post->user_id;
    }
}
```

## Route with middleware

```php
// routes/web.php
use App\Livewire\ShowPost;

Route::livewire('/posts/{post}', ShowPost::class)
    ->middleware(['auth', 'verified'])
    ->name('posts.show');
```

## Test

```php
use App\Livewire\ShowPost;
use App\Models\Post;
use App\Models\User;
use Livewire\Livewire;

it('refuses to delete a post owned by someone else', function () {
    // Published, so mount() lets the viewer in and the refusal comes from delete().
    $post = Post::factory()->create(['published_at' => now()]);

    Livewire::actingAs(User::factory()->create())
        ->test(ShowPost::class, ['post' => $post])
        ->call('delete')
        ->assertForbidden();
});

it('rejects a tampered locked property', function () {
    $post = Post::factory()->create();

    Livewire::actingAs($post->user)
        ->test(ShowPost::class, ['post' => $post])
        ->set('postId', 999);
})->throws(\Livewire\Features\SupportLockedProperties\CannotUpdateLockedPropertyException::class);
```

## Checklist

| Check | How |
|-------|-----|
| Identifiers cannot be changed by the client | `#[Locked]` |
| Every state-changing action is authorized | `$this->authorize()` inside the action |
| Authorization uses the stored record | `Post::findOrFail($this->postId)` |
| Internal helpers are not exposed | `protected` or `private` methods |
| Repeated actions are limited | `RateLimiter` keyed by user |
| Output is escaped | `{{ $var }}`, never `{!! $var !!}` on user data |
| Route middleware on later updates | Livewire re-applies only its default persistent middleware plus any you register with `Livewire::addPersistentMiddleware([...])`: do not rely on route middleware alone, authorize in the action |
