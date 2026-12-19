---
name: lang-files
description: Complete translation file examples (JSON per module, PHP only for framework files)
keywords: lang, messages, json, translations, modules
---

# Translation Files

One JSON file per language in each module, flat keys prefixed by the module, the same keys in every
language ([../modules.md](../modules.md)). The languages are the project's (`en`, `fr` below).

## Module JSON File

### File: FuseCore/Orders/Resources/lang/en.json

```json
{
    "orders.title": "Orders",
    "orders.welcome": "Welcome to our shop",
    "orders.hello": "Hello :name",
    "orders.goodbye": "Goodbye :name, see you :time",

    "orders.notifications.title": "Notifications",
    "orders.notifications.empty": "No notifications yet",
    "orders.notifications.new": "You have :count new notifications",

    "orders.items": "{0} No items|{1} One item|[2,*] :count items"
}
```

### File: FuseCore/Orders/Resources/lang/fr.json

```json
{
    "orders.title": "Commandes",
    "orders.welcome": "Bienvenue dans notre boutique",
    "orders.hello": "Bonjour :name",
    "orders.goodbye": "Au revoir :name, à :time",

    "orders.notifications.title": "Notifications",
    "orders.notifications.empty": "Aucune notification pour le moment",
    "orders.notifications.new": "Vous avez :count nouvelles notifications",

    "orders.items": "{0} Aucun article|{1} Un article|[2,*] :count articles"
}
```

## Shared JSON File

### File: FuseCore/Core/Resources/lang/en.json

```json
{
    "common.save": "Save",
    "common.cancel": "Cancel",
    "common.sign_in": "Sign In",
    "common.sign_out": "Sign Out"
}
```

### File: FuseCore/Core/Resources/lang/fr.json

```json
{
    "common.save": "Enregistrer",
    "common.cancel": "Annuler",
    "common.sign_in": "Se connecter",
    "common.sign_out": "Se déconnecter"
}
```

## Framework PHP File (stays PHP)

Laravel's own files come from `php artisan lang:publish` and are not translated into JSON.

### File: lang/fr/validation.php

```php
<?php

declare(strict_types=1);

return [
    'required' => 'Le champ :attribute est obligatoire.',
    'email' => 'Le champ :attribute doit être une adresse e-mail valide.',
];
```
