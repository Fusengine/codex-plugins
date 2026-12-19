---
name: table
description: Data table component with sorting, pagination, and filtering using tanstack/react-table
when-to-use: Displaying structured data in rows and columns, implementing complex tables with sorting and pagination
keywords: data-table, datatable, grid, spreadsheet, tanstack, react-table
priority: high
requires:
related:
---

# Table Component

> **Base:** same API on Base UI and Radix (plain `<table>` markup, verified against r/styles/{base,radix}-nova/table.json); TanStack Table is headless.
> React Aria differs: `aria-nova/table.json` wraps react-aria-components `Table`/`Column`/`Row`/`Cell` — `TableHead` goes directly in `TableHeader` (no `TableRow`), one `TableHead isRowHeader`, `TableCaption` after `</Table>` (`shadcn docs table --base aria`).
> Overlay pieces in data-table recipes (`DropdownMenuTrigger`, `Checkbox` header) follow the base rules — see [dropdown.md](dropdown.md) and [checkbox.md](checkbox.md). The recipes below show the Radix form; on Base UI use `render={<Button … />}` instead of `asChild` and the `indeterminate` prop on `Checkbox`.

Fully-featured data table built with [@tanstack/react-table](https://tanstack.com/table/latest) **v9** and shadcn/ui primitives, following the official guide: https://ui.shadcn.com/docs/components/radix/data-table (Base UI: `/docs/components/base/data-table`).

## Installation

```bash
bunx --bun shadcn@latest add table
bun add @tanstack/react-table   # v9: feature-based API (useTable + tableFeatures)
```

## Basic Table Structure

```tsx
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/modules/cores/shadcn/components/ui/table"

/** Static table. */
export function BasicTable() {
  const invoices = [
    {
      id: "INV001",
      status: "Paid",
      method: "Credit Card",
      amount: "$250.00",
    },
    // ... more rows
  ]

  return (
    <Table>
      <TableCaption>A list of your recent invoices.</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead className="w-[100px]">Invoice</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Method</TableHead>
          <TableHead className="text-right">Amount</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {invoices.map((invoice) => (
          <TableRow key={invoice.id}>
            <TableCell className="font-medium">{invoice.id}</TableCell>
            <TableCell>{invoice.status}</TableCell>
            <TableCell>{invoice.method}</TableCell>
            <TableCell className="text-right">{invoice.amount}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
```

## Table Features (v9)

TanStack Table v9 is feature-based: declare the behaviour the table uses with `tableFeatures()`; anything not listed is tree-shaken. The core row model is always on. Row models for optional features are `create*RowModel()` values registered on the features object (there are no `get*RowModel` options any more), and the filter/sort functions the columns rely on go under `filterFns` / `sortFns`.

```tsx
// modules/invoices/components/data-table-features.ts
import {
  columnFilteringFeature,
  columnVisibilityFeature,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  filterFn_includesString,
  globalFilteringFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_text,
  tableFeatures,
} from "@tanstack/react-table"

export const features = tableFeatures({
  columnFilteringFeature,
  columnVisibilityFeature,
  globalFilteringFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  filteredRowModel: createFilteredRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  sortedRowModel: createSortedRowModel(),
  filterFns: { includesString: filterFn_includesString },
  sortFns: { alphanumeric: sortFn_alphanumeric, text: sortFn_text },
})
```

```ts
// modules/invoices/src/interfaces/invoice-table.interface.ts
import type { features } from "../../components/data-table-features"

/** First generic of `ColumnDef`, `Column`, `Table` and `Row`: tells each type which feature APIs exist. */
export type DataTableFeatures = typeof features

export interface Invoice {
  id: string
  status: "pending" | "processing" | "success" | "failed"
  email: string
  amount: number
}
```

## Column Definitions

Define columns with `createColumnHelper<Features, Row>()`: `accessor` for data columns, `display` for columns without data, `columns([...])` to keep the types.

```tsx
import { createColumnHelper } from "@tanstack/react-table"
import { ArrowUpDown } from "lucide-react"

import { Button } from "@/modules/cores/shadcn/components/ui/button"
import type { DataTableFeatures, Invoice } from "../src/interfaces/invoice-table.interface"

const columnHelper = createColumnHelper<DataTableFeatures, Invoice>()

export const columns = columnHelper.columns([
  columnHelper.accessor("status", {
    header: "Status",
    cell: ({ row }) => (
      <div className="capitalize">{row.getValue("status")}</div>
    ),
  }),
  columnHelper.accessor("email", {
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        Email
        <ArrowUpDown />
      </Button>
    ),
  }),
  columnHelper.accessor("amount", {
    header: () => <div className="text-right">Amount</div>,
    cell: ({ row }) => {
      const amount = parseFloat(row.getValue("amount"))
      const formatted = new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
      }).format(amount)
      return <div className="text-right font-medium">{formatted}</div>
    },
  }),
])
```

## Data Table Pattern with Sorting & Pagination

`useTable` takes the `features` object. Pagination is on as soon as `rowPaginationFeature` and `createPaginatedRowModel()` are registered (10 rows per page); sorting only needs its state wired. Render headers and cells with `<table.FlexRender header={header} />` / `<table.FlexRender cell={cell} />` (the v8 `flexRender(...)` helper still works).

```tsx
import { useState } from "react"
import {
  useTable,
  type ColumnDef,
  type RowData,
  type SortingState,
} from "@tanstack/react-table"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/modules/cores/shadcn/components/ui/table"
import { Button } from "@/modules/cores/shadcn/components/ui/button"
import type { DataTableFeatures } from "../src/interfaces/invoice-table.interface"
import { features } from "./data-table-features"

interface DataTableProps<TData extends RowData> {
  columns: ColumnDef<DataTableFeatures, TData>[]
  data: TData[]
}

/** Generic data table built on TanStack Table v9. */
export function DataTable<TData extends RowData>({
  columns,
  data,
}: DataTableProps<TData>) {
  const [sorting, setSorting] = useState<SortingState>([])

  const table = useTable({
    features,
    data,
    columns,
    onSortingChange: setSorting,
    state: {
      sorting,
    },
  })

  return (
    <div className="w-full">
      <div className="overflow-hidden rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder ? null : (
                      <table.FlexRender header={header} />
                    )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      <table.FlexRender cell={cell} />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center"
                >
                  No results.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination Controls */}
      <div className="flex items-center justify-end space-x-2 py-4">
        <Button
          variant="outline"
          size="sm"
          onClick={() => table.previousPage()}
          disabled={!table.getCanPreviousPage()}
        >
          Previous
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => table.nextPage()}
          disabled={!table.getCanNextPage()}
        >
          Next
        </Button>
      </div>
    </div>
  )
}
```

## Data Fetching

In a Vite SPA, fetch the rows with TanStack Query and pass them to `DataTable` (keep `data` stable: an empty array fallback must be a module constant, not `[]` inline):

```tsx
import { useQuery } from "@tanstack/react-query"

import { DataTable } from "@/modules/invoices/components/data-table"
import { columns } from "@/modules/invoices/components/columns"
import type { Invoice } from "@/modules/invoices/src/interfaces/invoice-table.interface"

const NO_INVOICES: Invoice[] = []

/** Loads the invoices from the API. */
async function fetchInvoices(): Promise<Invoice[]> {
  const response = await fetch("/api/invoices")
  if (!response.ok) {
    throw new Error("Failed to fetch invoices")
  }
  return response.json()
}

/** Page rendering invoices in the data table. */
export function InvoicesPage() {
  const { data = NO_INVOICES, isPending } = useQuery({
    queryKey: ["invoices"],
    queryFn: fetchInvoices,
  })

  return (
    <div className="container mx-auto py-10">
      <h1 className="mb-4 text-2xl font-bold">Invoices</h1>
      {isPending ? <p>Loading...</p> : <DataTable columns={columns} data={data} />}
    </div>
  )
}
```

## Advanced Features

### Filtering

The filtered row model and `columnFilteringFeature` are already in `features`: wire the filter state, then set a column filter from an input.

```tsx
import { useState } from "react"
import {
  useTable,
  type ColumnDef,
  type ColumnFiltersState,
  type RowData,
} from "@tanstack/react-table"

import { Input } from "@/modules/cores/shadcn/components/ui/input"
import type { DataTableFeatures } from "../src/interfaces/invoice-table.interface"
import { features } from "./data-table-features"

/** Data table with a filter on the `email` column. */
export function DataTableWithFilter<TData extends RowData>({
  columns,
  data,
}: {
  columns: ColumnDef<DataTableFeatures, TData>[]
  data: TData[]
}) {
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])

  const table = useTable({
    features,
    data,
    columns,
    onColumnFiltersChange: setColumnFilters,
    state: {
      columnFilters,
    },
  })

  return (
    <div className="w-full space-y-4">
      <Input
        placeholder="Filter emails..."
        value={(table.getColumn("email")?.getFilterValue() as string) ?? ""}
        onChange={(event) =>
          table.getColumn("email")?.setFilterValue(event.target.value)
        }
        className="max-w-sm"
      />
      {/* Table UI... */}
    </div>
  )
}
```

### Global filter

`globalFilteringFeature` adds one search box across every column (`table.setGlobalFilter`).

```tsx
import { useState } from "react"
import { useTable, type ColumnDef, type RowData } from "@tanstack/react-table"

import { Input } from "@/modules/cores/shadcn/components/ui/input"
import type { DataTableFeatures } from "../src/interfaces/invoice-table.interface"
import { features } from "./data-table-features"

/** Data table with a search across all columns. */
export function DataTableWithGlobalFilter<TData extends RowData>({
  columns,
  data,
}: {
  columns: ColumnDef<DataTableFeatures, TData>[]
  data: TData[]
}) {
  const [globalFilter, setGlobalFilter] = useState("")

  const table = useTable({
    features,
    data,
    columns,
    onGlobalFilterChange: setGlobalFilter,
    state: {
      globalFilter,
    },
  })

  return (
    <div className="w-full space-y-4">
      <Input
        placeholder="Filter all columns..."
        value={globalFilter}
        onChange={(event) => table.setGlobalFilter(event.target.value)}
        className="max-w-sm"
      />
      <p>{table.getFilteredRowModel().rows.length} row(s)</p>
      {/* Table UI... */}
    </div>
  )
}
```

### Row Selection

```tsx
import { createColumnHelper } from "@tanstack/react-table"

import { Checkbox } from "@/modules/cores/shadcn/components/ui/checkbox"
import type { DataTableFeatures, Invoice } from "../src/interfaces/invoice-table.interface"

const columnHelper = createColumnHelper<DataTableFeatures, Invoice>()

export const selectColumn = columnHelper.display({
  id: "select",
  header: ({ table }) => (
    <Checkbox
      checked={
        table.getIsAllPageRowsSelected() ||
        (table.getIsSomePageRowsSelected() && "indeterminate")
      }
      onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
      aria-label="Select all"
    />
  ),
  cell: ({ row }) => (
    <Checkbox
      checked={row.getIsSelected()}
      onCheckedChange={(value) => row.toggleSelected(!!value)}
      aria-label="Select row"
    />
  ),
  enableSorting: false,
  enableHiding: false,
})
```

Put `selectColumn` first in the `columnHelper.columns([...])` list. Base UI: replace the `checked={… "indeterminate"}` expression with `checked={table.getIsAllPageRowsSelected()}` plus `indeterminate={table.getIsSomePageRowsSelected() && !table.getIsAllPageRowsSelected()}`.

## CSS Classes

- `.rounded-md` - Rounded corners
- `.border` - Light gray border
- `.text-right` - Right-aligned text
- `.font-medium` - Medium weight text
- `.h-24` - 96px height
- `.space-x-2` - Horizontal spacing

## API Reference (TanStack Table v9)

- `useTable({ features, data, columns, ... })` - Main hook (replaces v8 `useReactTable`)
- `tableFeatures({ ... })` - Declares features, row models, filter and sort functions
- `ColumnDef<TFeatures, TData>` - Column definition type (features first)
- `createColumnHelper<TFeatures, TData>()` - `accessor`, `display`, `columns([...])`
- `<table.FlexRender header={header} />` / `cell={cell}` - Render header and cell content (v8 `flexRender()` still works)
- `createSortedRowModel()` - Add sorting support (v8 `getSortedRowModel()`)
- `createPaginatedRowModel()` - Add pagination support (v8 `getPaginationRowModel()`)
- `createFilteredRowModel()` - Add filtering support (v8 `getFilteredRowModel()`)
