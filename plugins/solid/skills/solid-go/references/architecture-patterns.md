---
name: architecture-patterns
applies-to: "**/*.go"
description: Architecture patterns for Go - modular, hexagonal (ports and adapters), internal/modules structure, layer responsibilities
when-to-use: project structure planning, organizing features, understanding module layout, hexagonal architecture
keywords: architecture, modular, hexagonal, ports and adapters, clean architecture, internal/modules, layer responsibilities
priority: high
related: single-responsibility.md, dependency-inversion.md, interface-segregation.md
---

# Architecture Patterns for Go

## Modular Architecture

One folder per feature: `internal/modules/[feature]/`. A new project follows this tree; an existing one keeps its own layout (rule `04-solid-dry-rules`).

### Standard Module Layout

```
internal/modules/[feature]/
├── handlers/              # HTTP handlers
│   ├── create.go         # CreateUser handler
│   ├── get.go            # GetUser handler
│   └── handlers_test.go  # Handler tests
├── services/             # Business logic
│   ├── user_service.go
│   └── user_service_test.go
├── repositories/         # Data access
│   ├── repository.go
│   └── repository_test.go
├── interfaces/           # Interfaces
│   ├── repository.go     # Repository interface
│   ├── sender.go         # External service interface
│   └── logger.go         # Logger interface
├── models/               # Domain entities
│   ├── user.go
│   └── errors.go
└── module.go             # Optional: Module orchestrator
```

---

## Complete Project Structure

```
myapp/
├── cmd/
│   └── server/
│       └── main.go           # Composition root - Wires all dependencies
│
├── internal/
│   ├── modules/
│   │   ├── users/
│   │   │   ├── handlers/
│   │   │   │   ├── create.go
│   │   │   │   ├── get.go
│   │   │   │   └── handlers_test.go
│   │   │   ├── services/
│   │   │   │   ├── user_service.go
│   │   │   │   └── user_service_test.go
│   │   │   ├── repositories/
│   │   │   │   ├── postgres.go      # Concrete implementation
│   │   │   │   ├── memory.go        # For testing
│   │   │   │   └── repository_test.go
│   │   │   ├── interfaces/
│   │   │   │   ├── repository.go    # UserRepository interface
│   │   │   │   ├── sender.go        # EmailSender interface
│   │   │   │   └── logger.go        # Logger interface
│   │   │   └── models/
│   │   │       ├── user.go
│   │   │       └── errors.go
│   │   │
│   │   ├── orders/
│   │   │   ├── handlers/
│   │   │   ├── services/
│   │   │   ├── repositories/
│   │   │   ├── interfaces/
│   │   │   └── models/
│   │   │
│   │   └── products/
│   │       ├── handlers/
│   │       ├── services/
│   │       ├── repositories/
│   │       ├── interfaces/
│   │       └── models/
│   │
│   └── core/                 # Shared across features
│       ├── services/
│       │   ├── email_service.go     # Shared email service
│       │   └── cache_service.go     # Shared cache service
│       ├── interfaces/
│       │   ├── mailer.go            # Shared Mailer interface
│       │   └── cache.go             # Shared Cache interface
│       └── models/
│           ├── pagination.go        # Shared pagination
│           └── errors.go            # Shared error types
│
├── pkg/
│   ├── httpclient/                  # Public HTTP client
│   └── logger/                      # Public logger utility
│
├── go.mod
├── go.sum
└── README.md
```

---

## Hexagonal Architecture (Ports & Adapters)

**Core principle**: Application logic isolated from external dependencies.

### Layer Diagram

```
┌─────────────────────────────────────────────┐
│        External World (HTTP, DB, 3rd-party) │
├─────────────────────────────────────────────┤
│  Adapters (Implementations)                 │
│  ├─ HTTP Handlers                           │
│  ├─ PostgreSQL Repository                   │
│  ├─ Redis Cache                             │
│  └─ Stripe Payment Provider                 │
├─────────────────────────────────────────────┤
│  Ports (Interfaces) - Boundaries            │
│  ├─ Repository interface                    │
│  ├─ Cache interface                         │
│  └─ PaymentProvider interface               │
├─────────────────────────────────────────────┤
│  Core Application Logic (Services)          │
│  ├─ Business rules                          │
│  ├─ Workflows                               │
│  ├─ Domain models                           │
│  └─ No external dependencies!               │
└─────────────────────────────────────────────┘
```

### Implementation

**Core** (business logic - no external dependencies):
```go
// internal/modules/orders/services/order_service.go
package services

import (
    "context"

    "myapp/internal/modules/orders/interfaces"
    "myapp/internal/modules/orders/models"
)

type OrderService struct {
    repo    interfaces.OrderRepository // Interface only
    payment interfaces.PaymentProvider // Interface only
}

func (s *OrderService) CreateOrder(ctx context.Context, items []*models.Item) (*models.Order, error) {
    total := s.calculateTotal(items)
    // Business logic - no DB, no HTTP
    order := &models.Order{Items: items, Total: total}
    if err := s.repo.Save(ctx, order); err != nil { // Delegates to adapter
        return nil, err
    }
    return order, nil
}

func (s *OrderService) calculateTotal(items []*models.Item) int {
    total := 0
    for _, item := range items {
        total += item.Price * item.Quantity
    }
    return total
}
```

**Ports** (interfaces - define contracts):
```go
// internal/modules/orders/interfaces/repository.go
package interfaces

import (
    "context"

    "myapp/internal/modules/orders/models"
)

type OrderRepository interface {
    Save(ctx context.Context, order *models.Order) error
    Get(ctx context.Context, id string) (*models.Order, error)
}

// internal/modules/orders/interfaces/payment.go
package interfaces

import "context"

type PaymentProvider interface {
    Charge(ctx context.Context, amount int, token string) error
}
```

**Adapters** (implementations - talk to external world):
```go
// internal/modules/orders/repositories/postgres.go
package repositories

import (
    "context"
    "database/sql"

    "myapp/internal/modules/orders/models"
)

type PostgresRepository struct {
    db *sql.DB
}

func (r *PostgresRepository) Save(ctx context.Context, order *models.Order) error {
    // Actual DB code
    _, err := r.db.ExecContext(ctx,
        "INSERT INTO orders (id, total) VALUES ($1, $2)",
        order.ID, order.Total)
    return err
}

func (r *PostgresRepository) Get(ctx context.Context, id string) (*models.Order, error) {
    order := &models.Order{}
    row := r.db.QueryRowContext(ctx, "SELECT id, total FROM orders WHERE id = $1", id)
    if err := row.Scan(&order.ID, &order.Total); err != nil {
        return nil, err
    }
    return order, nil
}

// internal/modules/orders/repositories/stripe.go (adapter)
package repositories

import (
    "context"

    "myapp/internal/platform/stripe" // project wrapper around the Stripe SDK
)

type StripePaymentAdapter struct {
    apiKey string
}

func (s *StripePaymentAdapter) Charge(ctx context.Context, amount int, token string) error {
    // Call Stripe API
    return stripe.Charge(token, amount)
}
```

**Handlers** (HTTP adapters - input):
```go
// internal/modules/orders/handlers/create.go
package handlers

import (
    "encoding/json"
    "net/http"

    "myapp/internal/modules/orders/models"
    "myapp/internal/modules/orders/services"
)

type CreateOrderRequest struct {
    Items []*models.Item `json:"items"`
}

type CreateOrderHandler struct {
    service *services.OrderService
}

func (h *CreateOrderHandler) ServeHTTP(w http.ResponseWriter, r *http.Request) {
    var req CreateOrderRequest
    json.NewDecoder(r.Body).Decode(&req)

    order, err := h.service.CreateOrder(r.Context(), req.Items)
    if err != nil {
        http.Error(w, err.Error(), 400)
        return
    }

    json.NewEncoder(w).Encode(order)
}
```

---

## Layer Responsibilities

| Layer | Responsibility | Example |
|-------|-----------------|---------|
| **Handler** | HTTP I/O, request parsing, response formatting | Parse JSON, call service, return HTTP response |
| **Service** | Business logic, orchestration, workflows | Calculate order total, update inventory |
| **Repository** | Data access, queries, persistence | SELECT, INSERT, UPDATE operations |
| **Port** | Interface contract | UserRepository, EmailSender interfaces |
| **Model** | Domain entities, value objects | User struct, Order struct |
| **Core Service** | Shared business logic (cross-feature) | Email sending, caching, pagination |

---

## Feature Module Rules

### Rule 1: Feature Independence
Each feature module is **independent**:

```
internal/modules/users/          # Users feature - independent
internal/modules/orders/         # Orders feature - independent
internal/modules/products/       # Products feature - independent
```

Features **can depend on** `internal/core/` but **not on each other**.

### Rule 2: Clear Dependencies
```go
// ✅ GOOD: Orders depends on core services
type OrderService struct {
    orderRepo interfaces.OrderRepository
    emailSvc  *coreservices.EmailService  // internal/core/services
}

// ❌ BAD: Circular dependency between features
type OrderService struct {
    userService *users.UserService  // Cross-feature dependency!
}
```

### Rule 3: Interfaces at Boundary
```go
internal/modules/users/
├── interfaces/           # Interfaces exported
│   └── repository.go
├── models/               # Models exported
│   └── user.go
├── handlers/             # Handlers (internal)
├── services/             # Services (internal)
└── repositories/         # Repositories (internal)

// ✅ GOOD: Export only interfaces/models
import "myapp/internal/modules/users/interfaces"
import "myapp/internal/modules/users/models"

// ❌ BAD: Import internal implementation
import "myapp/internal/modules/users/services"  // Implementation detail!
```

---

## Shared Code (internal/core/)

### When to Extract to Core
1. Used by **2+ features**
2. Generic utility (pagination, caching)
3. Cross-cutting concern (logging, error handling)

### Example: Email Service

Feature 1: Users (send welcome email)
Feature 2: Orders (send confirmation email)

```
internal/core/services/
└── email_service.go

internal/core/interfaces/
└── mailer.go

// Users feature imports core
type UserService struct {
    repo   interfaces.UserRepository
    mailer coreinterfaces.Mailer  // ✅ internal/core/interfaces
}

// Orders feature imports core
type OrderService struct {
    repo   interfaces.OrderRepository
    mailer coreinterfaces.Mailer  // ✅ internal/core/interfaces
}
```

---

## Avoiding Anti-Patterns

### ❌ Anti-Pattern: Flat Structure
```
internal/
├── handlers.go          # Which feature?
├── services.go          # Which feature?
├── repositories.go      # Which feature?
└── models.go            # Which feature?
```

### ✅ Correct: Modular Structure
```
internal/modules/users/
├── handlers/
├── services/
├── repositories/
└── models/
```

### ❌ Anti-Pattern: Circular Dependencies
```
users/ → orders/ → users/  # CYCLE!
```

### ✅ Correct: One-way Dependencies
```
orders/ → core/
users/  → core/
products/ → core/
// No cross-feature dependencies
```

### ❌ Anti-Pattern: Implementation Leaking
```go
import "myapp/internal/modules/users/services"  // WRONG!
```

### ✅ Correct: Interface-Based
```go
import "myapp/internal/modules/users/interfaces"    // Interfaces only
```

---

## Testing Strategy

### Unit Tests (within module)
```
internal/modules/users/services/user_service_test.go
internal/modules/users/repositories/repository_test.go
```

### Integration Tests (cross-layer)
```
internal/modules/users/handlers/handlers_test.go  # Handler + Service
```

### Acceptance Tests (end-to-end)
```
test/
└── acceptance_test.go  # Full request → response
```

---

## Checklist

- [ ] New project with several features: all code in `internal/modules/[feature]/`
- [ ] Ports (interfaces) in separate `interfaces/` directory
- [ ] No cross-feature dependencies (only → core)
- [ ] Handler is thin, delegates to Service
- [ ] Service uses Repositories/Ports
- [ ] Repository is data access only
- [ ] Every file within `FUSE_SOLID_MAX_LINES`
- [ ] Shared code in `internal/core/`
- [ ] Handlers import interfaces, not services
- [ ] Godoc on all exported functions
- [ ] Error handling consistent across layers
