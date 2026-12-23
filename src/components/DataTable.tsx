import type { ReactNode } from 'react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { cn } from '@/lib/utils'

export type Column<T> = {
  header: ReactNode
  cell: (row: T) => ReactNode
  className?: string
}

export function DataTable<T extends { id: string }>({
  columns,
  rows,
  empty = 'Nothing here yet.',
  className,
  onRowClick,
}: {
  columns: Column<T>[]
  rows: T[]
  empty?: string
  className?: string
  /** Makes each row clickable. Links, buttons and menus inside a row keep their own behavior. */
  onRowClick?: (row: T) => void
}) {
  return (
    <div className={cn('overflow-hidden rounded-lg border', className)}>
      <Table className="text-[13px]">
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            {columns.map((column, i) => (
              <TableHead key={i} className={cn('px-3 font-normal text-muted-foreground', column.className)}>
                {column.header}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow
              key={row.id}
              className={onRowClick ? 'cursor-pointer' : undefined}
              onClick={
                onRowClick
                  ? (e) => {
                      if (!(e.target as HTMLElement).closest('a, button, [role="menuitem"]')) onRowClick(row)
                    }
                  : undefined
              }
            >
              {columns.map((column, i) => (
                <TableCell key={i} className={cn('h-[35px] px-3 py-2', column.className)}>
                  {column.cell(row)}
                </TableCell>
              ))}
            </TableRow>
          ))}
          {rows.length === 0 && (
            <TableRow>
              <TableCell colSpan={columns.length} className="h-20 text-center text-muted-foreground">
                {empty}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  )
}
