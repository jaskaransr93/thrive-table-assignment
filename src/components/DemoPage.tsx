import React from "react";
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";

import type {
  ColumnDef,
  Row,
  SortingState,
} from "@tanstack/react-table";

import type { Person } from "../data/demo-table-data";

import DraggableTableHeader from "./DraggableHeader";
import { TableProvider } from "./Table/Context";
import Table, { TableBody, TableBodyRow, TableFooter, TableHeader, TableHeaderRow, TableCell } from "./Table/Table";
import { useFetchFakeData } from "./useFetchFakeData";
import { useTableVirtualizer } from "./useTableVirtualizer";

function TableDemo() {
  const tableContainerRef = React.useRef<HTMLDivElement>(null);
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const columns = React.useMemo<ColumnDef<Person, any>[]>(
    () => [
      {
        accessorKey: "id",
        id: "id",
        filterFn: "equalsString", //note: normal non-fuzzy filter column - exact match required
      },
      {
        accessorFn: (row) => `${row.firstName} ${row.lastName}`,
        id: "fullName",
        header: "Full Name",
        cell: (info) => info.getValue(),
      },
      {
        accessorKey: "firstName",
        id: "firstName",
        cell: (info) => info.getValue(),
        header: () => <span>First Name</span>,
      },
      {
        accessorFn: (row) => row.lastName,
        id: "lastName",
        cell: (info) => info.getValue(),
        header: () => <span>Last Name</span>,
      },
      {
        accessorKey: "email",
        cell: (info) => info.getValue(),
        id: "email",
        header: () => <span>Email</span>,
      },
      {
        accessorKey: "city",
        cell: (info) => info.getValue(),
        id: "city",
        header: () => <span>City</span>,
      },
      {
        accessorKey: "registeredDate",
        cell: (info) => info.getValue()?.toLocaleDateString(),
        id: "registeredDate",
        header: () => <span>Registered Date</span>,
      },
      {
        accessorFn: ({ registeredDate }) =>
          Math.floor(
            (new Date().getTime() - new Date(registeredDate).getTime()) /
              (1000 * 60 * 60 * 24)
          ) + 1,
        cell: (info) => info.getValue(),
        id: "daysSinceRegistered",
        header: () => <span>DSA</span>,
      },
    ],
    []
  );

  const [columnOrder, setColumnOrder] = React.useState<string[]>(() =>
    columns.map((c) => c.id!)
  );

  const { data, fetchMoreOnBottomReached, isLoading, totalDBRowCount } = useFetchFakeData({ sorting, columns });

  React.useEffect(() => {
    fetchMoreOnBottomReached(tableContainerRef.current);
  }, [fetchMoreOnBottomReached]);

  const table = useReactTable({
    data,
    columns,
    state: {
      columnOrder,
      sorting
    },
    onColumnOrderChange: setColumnOrder,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(), //client side filtering
    getSortedRowModel: getSortedRowModel(),
    manualSorting: true,
    debugTable: true,
    debugHeaders: true,
    debugColumns: false,
  });

  const { rows, rowVirtualizer } = useTableVirtualizer({
    setSorting,
    table,
    tableContainerRef
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <span className="text-gray-500">Loading...</span>
      </div>
    );
  }

  return (
    <TableProvider columnOrder={columnOrder} setColumnOrder={setColumnOrder} sorting={sorting} setSorting={setSorting} table={table}>
        <Table tableContainerRef={tableContainerRef} onScroll={(e) => fetchMoreOnBottomReached(e.target as HTMLDivElement)}>
          <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableHeaderRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <DraggableTableHeader key={header.id} header={header} />
              ))}
            </TableHeaderRow>
          ))}
          </TableHeader>
          <TableBody style={{
                    height: `${rowVirtualizer.getTotalSize()}px`
                }}>
                {rowVirtualizer.getVirtualItems().map((virtualRow) => {
                const row = rows[virtualRow.index] as Row<Person>
                return (
                  <TableBodyRow
                    key={row.id}
                    style={{
                      transform: `translateY(${virtualRow.start}px)`,
                    }}
                    ref={(node) => rowVirtualizer.measureElement(node)} //measure dynamic row height
                    dataIndex={virtualRow.index} //needed for dynamic row height measurement
                  >
                    {row.getVisibleCells().map((cell) => {
                      return (
                        <TableCell key={cell.id} style={{
                          width: cell.column.getSize(),
                          wordBreak: "break-word",
                        }}>
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext()
                          )}
                        </TableCell>
                      );
                    })}
                  </TableBodyRow>
                );
                })}
          </TableBody>
          <TableFooter>
            {Number(rowVirtualizer.range?.startIndex) + 1} - {Number(rowVirtualizer.range?.endIndex) + 1} of {totalDBRowCount} rows             
          </TableFooter>
        </Table>
    </TableProvider>
  )
}

export default TableDemo;
