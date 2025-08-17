import { renderHook, act } from "@testing-library/react";
import { useTableVirtualizer } from "./useTableVirtualizer";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";

// ---- Mocks ----
const scrollToIndexMock = vi.fn();


const useVirtualizerMock: vi.Mock = vi.fn((config: any) => ({
  scrollToIndex: scrollToIndexMock,
}));

vi.mock("@tanstack/react-virtual", () => ({
  // Pass the single config through — no rest args spread needed.
  useVirtualizer: (config: any) => useVirtualizerMock(config),
}));

type Row = { id: string };
type TableRowModel = { rows: Row[] };

type TableLike = {
  getRowModel: () => TableRowModel;
  setOptions: (updater: (prev: any) => any) => void;
};

const createTableMock = (initialRows: Row[] = []): {
  table: TableLike;
  setRows: (rows: Row[]) => void;
  getLastOptions: () => any;
} => {
  let rows = initialRows;
  let lastOptions: any = {};
  const table: TableLike = {
    getRowModel: () => ({ rows }),
    setOptions: (updater) => {
      lastOptions = updater(lastOptions);
    },
  };
  return {
    table,
    setRows: (next) => {
      rows = next;
    },
    getLastOptions: () => lastOptions,
  };
};

const setSortingMock = vi.fn();

const makeRef = <T extends HTMLElement>() => {
  const div = document.createElement("div");
  return { current: div as unknown as T };
};

const originalUA = navigator.userAgent;

// Helper to override userAgent for Firefox/non-Firefox tests
const setUserAgent = (ua: string) => {
  Object.defineProperty(window.navigator, "userAgent", {
    value: ua,
    configurable: true,
  });
};

const getFirstCallArg = (mockFn: vi.Mock) => {
  const call = mockFn.mock.calls[0];
  return (call?.[0] ?? undefined) as any;
};

describe("useTableVirtualizer", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    setUserAgent("Mozilla/5.0 (Macintosh; Intel Mac OS X) AppleWebKit Chrome");
  });

  afterAll(() => {
    setUserAgent(originalUA);
  });

  it("calls useVirtualizer with correct defaults and returns rows & rowVirtualizer", () => {
    const { table } = createTableMock([{ id: "1" }, { id: "2" }]);
    const tableContainerRef = makeRef<HTMLDivElement>();

    const { result } = renderHook(() =>
      useTableVirtualizer({
        setSorting: setSortingMock,
        table: table as any,
        tableContainerRef,
      })
    );

    expect(result.current.rows).toEqual([{ id: "1" }, { id: "2" }]);
    expect(result.current.rowVirtualizer.scrollToIndex).toBe(scrollToIndexMock);

    expect(useVirtualizerMock).toHaveBeenCalledTimes(1);

    const callArg = getFirstCallArg(useVirtualizerMock);
    expect(callArg).toBeDefined();

    expect(callArg.count).toBe(2);
    expect(typeof callArg.estimateSize).toBe("function");
    expect(callArg.estimateSize()).toBe(40);
    expect(callArg.overscan).toBe(10);
    expect(callArg.getScrollElement()).toBe(tableContainerRef.current);
    expect(typeof callArg.measureElement).toBe("function");
  });

  it("disables measureElement when userAgent includes Firefox", () => {
    setUserAgent(
      "Mozilla/5.0 (Windows NT 10.0; rv:109.0) Gecko/20100101 Firefox/117.0"
    );

    const { table } = createTableMock([{ id: "1" }]);
    const tableContainerRef = makeRef<HTMLDivElement>();

    renderHook(() =>
      useTableVirtualizer({
        setSorting: setSortingMock,
        table: table as any,
        tableContainerRef,
      })
    );

    expect(useVirtualizerMock).toHaveBeenCalledTimes(1);
    const callArg = getFirstCallArg(useVirtualizerMock);
    expect(callArg).toBeDefined();
    expect(callArg.measureElement).toBeUndefined();
  });

  it("wires onSortingChange via table.setOptions and scrolls to top when rows exist", () => {
    const { table, getLastOptions } = createTableMock([
      { id: "1" },
      { id: "2" },
      { id: "3" },
    ]);
    const tableContainerRef = makeRef<HTMLDivElement>();

    renderHook(() =>
      useTableVirtualizer({
        setSorting: setSortingMock,
        table: table as any,
        tableContainerRef,
      })
    );

    const opts = getLastOptions();
    expect(typeof opts.onSortingChange).toBe("function");

    const updater = vi.fn((prev) => prev);

    act(() => {
      opts.onSortingChange(updater);
    });

    expect(setSortingMock).toHaveBeenCalledTimes(1);
    expect(setSortingMock).toHaveBeenCalledWith(updater);
    expect(scrollToIndexMock).toHaveBeenCalledTimes(1);
    expect(scrollToIndexMock).toHaveBeenCalledWith(0);
  });

  it("does not scroll when there are no rows", () => {
    const { table, getLastOptions } = createTableMock([]);
    const tableContainerRef = makeRef<HTMLDivElement>();

    renderHook(() =>
      useTableVirtualizer({
        setSorting: setSortingMock,
        table: table as any,
        tableContainerRef,
      })
    );

    const opts = getLastOptions();
    const updater = vi.fn((prev) => prev);

    act(() => {
      opts.onSortingChange(updater);
    });

    expect(setSortingMock).toHaveBeenCalledTimes(1);
    expect(scrollToIndexMock).not.toHaveBeenCalled();
  });

  it("passes the current row count to useVirtualizer when rows change before render", () => {
    const { table, setRows } = createTableMock([{ id: "a" }]);
    setRows([{ id: "a" }, { id: "b" }, { id: "c" }, { id: "d" }]);

    const tableContainerRef = makeRef<HTMLDivElement>();

    renderHook(() =>
      useTableVirtualizer({
        setSorting: setSortingMock,
        table: table as any,
        tableContainerRef,
      })
    );

    expect(useVirtualizerMock).toHaveBeenCalledTimes(1);
    const callArg = getFirstCallArg(useVirtualizerMock);
    expect(callArg).toBeDefined();
    expect(callArg.count).toBe(4);
  });
});
