import type { OnChangeFn, SortingState, Table } from "@tanstack/react-table";
import { useVirtualizer } from "@tanstack/react-virtual";

interface UseTableVirtualizerProps {
    setSorting: React.Dispatch<React.SetStateAction<SortingState>>;
    table: Table<any>;
    tableContainerRef: React.RefObject<HTMLDivElement | null>;
}

export const useTableVirtualizer = ({ setSorting, table, tableContainerRef }: UseTableVirtualizerProps) => {

      //scroll to top of table when sorting changes
  const handleSortingChange: OnChangeFn<SortingState> = (updater) => {
    setSorting(updater);
    if (!!table.getRowModel().rows.length) {
      rowVirtualizer.scrollToIndex?.(0);
    }
  };

  //since this table option is derived from table row model state, we're using the table.setOptions utility
  table.setOptions((prev) => ({
    ...prev,
    onSortingChange: handleSortingChange,
  }));

  const { rows } = table.getRowModel();

  const rowVirtualizer = useVirtualizer({
    count: rows.length,
    estimateSize: () => 40, //estimate row height for accurate scrollbar dragging
    getScrollElement: () => tableContainerRef.current,
    //measure dynamic row height, except in firefox because it measures table border height incorrectly
    measureElement:
      typeof window !== "undefined" &&
      navigator.userAgent.indexOf("Firefox") === -1
        ? (element) => element?.getBoundingClientRect().height
        : undefined,
    overscan: 10,
  });

  return { rows, rowVirtualizer }

}
