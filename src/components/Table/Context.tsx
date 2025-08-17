import { Column, ColumnDef, getCoreRowModel, getSortedRowModel, type SortingState, type Table, useReactTable } from "@tanstack/react-table";
import type React from "react";
import { createContext, useState } from "react";


interface TableContextType {
    setColumnOrder: React.Dispatch<React.SetStateAction<string[]>>;
    columnOrder: string[];
    sorting: SortingState;
    setSorting?: React.Dispatch<React.SetStateAction<SortingState>>;
    table: Table<any>;
}

// Step 1: Create a Context object
export const TableContext = createContext<TableContextType>({
    setColumnOrder: () => {},
    columnOrder: [],
    sorting: [],
    table: {} as Table<any>,
});

interface TableProviderProps {
    children: React.ReactNode;  
}

// Step 2: Create a Provider component
export const TableProvider: React.FC<TableContextType & TableProviderProps> = ({ columnOrder, setColumnOrder, sorting, setSorting, table, children }) => {
  return (
    <TableContext.Provider value={{ columnOrder, setColumnOrder, sorting, setSorting, table }}>
      {children}
    </TableContext.Provider>
  );
};