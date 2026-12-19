---
name: McpServer.php
description: Laravel MCP Server, Tools, Resources, Prompts from official Laravel 13 docs
keywords: mcp, model context protocol, ai, tools, resources
source: https://laravel.com/docs/12.x/mcp
---

# Laravel MCP Templates

## Installation

```shell
composer require laravel/mcp
php artisan vendor:publish --tag=ai-routes
```

## Create Components

```shell
php artisan make:mcp-server WeatherServer
php artisan make:mcp-tool CurrentWeatherTool
php artisan make:mcp-resource WeatherGuidelinesResource
php artisan make:mcp-prompt DescribeWeatherPrompt
```

## MCP Server Class

```php
<?php

namespace App\Mcp\Servers;

use Laravel\Mcp\Server;

class WeatherServer extends Server
{
    /**
     * The MCP server's name.
     */
    protected string $name = 'Weather Server';

    /**
     * The MCP server's version.
     */
    protected string $version = '1.0.0';

    /**
     * The MCP server's instructions for the LLM.
     */
    protected string $instructions = 'This server provides weather information and forecasts.';

    /**
     * The tools registered with this MCP server.
     *
     * @var array<int, class-string<\Laravel\Mcp\Server\Tool>>
     */
    protected array $tools = [
        CurrentWeatherTool::class,
    ];

    /**
     * The resources registered with this MCP server.
     *
     * @var array<int, class-string<\Laravel\Mcp\Server\Resource>>
     */
    protected array $resources = [
        WeatherGuidelinesResource::class,
    ];

    /**
     * The prompts registered with this MCP server.
     *
     * @var array<int, class-string<\Laravel\Mcp\Server\Prompt>>
     */
    protected array $prompts = [
        DescribeWeatherPrompt::class,
    ];
}
```

## Register Server (routes/ai.php)

```php
use App\Mcp\Servers\WeatherServer;
use Laravel\Mcp\Facades\Mcp;

// Web server (HTTP/SSE)
Mcp::web('/mcp/weather', WeatherServer::class);

// With Sanctum authentication
Mcp::web('/mcp/weather', WeatherServer::class)
    ->middleware('auth:sanctum');

// Local server (Stdio)
Mcp::local('weather', WeatherServer::class);
```

## MCP Tool Class

Metadata comes from attributes (`#[Name]`, `#[Description]`, annotation attributes); `handle()` receives a `Laravel\Mcp\Request` and returns a `Laravel\Mcp\Response`.

```php
<?php

namespace App\Mcp\Tools;

use Illuminate\Contracts\JsonSchema\JsonSchema;
use Laravel\Mcp\Request;
use Laravel\Mcp\Response;
use Laravel\Mcp\Server\Attributes\Description;
use Laravel\Mcp\Server\Attributes\Name;
use Laravel\Mcp\Server\Tool;
use Laravel\Mcp\Server\Tools\Annotations\IsOpenWorld;
use Laravel\Mcp\Server\Tools\Annotations\IsReadOnly;

#[Name('get_current_weather')]
#[Description('Get current weather for a location')]
#[IsReadOnly]
#[IsOpenWorld]
class CurrentWeatherTool extends Tool
{
    /**
     * The tool's input schema.
     *
     * @return array<string, \Illuminate\JsonSchema\Types\Type>
     */
    public function schema(JsonSchema $schema): array
    {
        return [
            'location' => $schema->string()
                ->description('City name or coordinates')
                ->required(),
        ];
    }

    /**
     * Execute the tool.
     */
    public function handle(Request $request): Response
    {
        $location = $request->get('location');

        // Fetch weather data...
        return Response::text("Current weather in {$location}: 72°F, Sunny");
    }
}
```

## MCP Resource Class

```php
<?php

namespace App\Mcp\Resources;

use Laravel\Mcp\Request;
use Laravel\Mcp\Response;
use Laravel\Mcp\Server\Attributes\Description;
use Laravel\Mcp\Server\Attributes\MimeType;
use Laravel\Mcp\Server\Attributes\Name;
use Laravel\Mcp\Server\Attributes\Uri;
use Laravel\Mcp\Server\Resource;

#[Name('Weather Guidelines')]
#[Uri('weather://guidelines')]
#[MimeType('text/plain')]
#[Description('Guidelines for interpreting weather data')]
class WeatherGuidelinesResource extends Resource
{
    /**
     * Get the resource contents.
     */
    public function handle(Request $request): Response
    {
        return Response::text('Weather interpretation guidelines...');
    }
}
```

## MCP Prompt Class

```php
<?php

namespace App\Mcp\Prompts;

use Laravel\Mcp\Request;
use Laravel\Mcp\Response;
use Laravel\Mcp\Server\Attributes\Description;
use Laravel\Mcp\Server\Attributes\Name;
use Laravel\Mcp\Server\Prompt;
use Laravel\Mcp\Server\Prompts\Argument;

#[Name('describe_weather')]
#[Description('Generate a weather description')]
class DescribeWeatherPrompt extends Prompt
{
    /**
     * The prompt's arguments.
     *
     * @return array<int, Argument>
     */
    public function arguments(): array
    {
        return [
            new Argument(
                name: 'location',
                description: 'The location to describe weather for',
                required: true,
            ),
        ];
    }

    /**
     * Get the prompt messages.
     */
    public function handle(Request $request): Response
    {
        $location = $request->get('location');

        return Response::text("Describe the typical weather in {$location}.");
    }
}
```

## Testing with Inspector

```shell
# Web server
php artisan mcp:inspector mcp/weather

# Local server
php artisan mcp:inspector weather
```

## Tool Annotations

Annotations are class attributes in `Laravel\Mcp\Server\Tools\Annotations`:

```php
use Laravel\Mcp\Server\Tool;
use Laravel\Mcp\Server\Tools\Annotations\IsDestructive;
use Laravel\Mcp\Server\Tools\Annotations\IsIdempotent;
use Laravel\Mcp\Server\Tools\Annotations\IsOpenWorld;
use Laravel\Mcp\Server\Tools\Annotations\IsReadOnly;

#[IsReadOnly]                // Only reads data
#[IsDestructive(false)]      // Does not delete data
#[IsIdempotent]              // Safe to retry
#[IsOpenWorld]               // Interacts with external services
class CurrentWeatherTool extends Tool {}
```
