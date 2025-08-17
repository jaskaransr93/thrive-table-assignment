// src/components/Table/Table.test.tsx
import * as React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";

// --- use the REAL context, not a mock ---
import { TableContext } from "./Context";

// ---- Minimal dnd-kit mocks ----
let latestDndProps: any = null;

vi.mock("@dnd-kit/core", () => {
  const DndContext = (props: any) => {
    latestDndProps = props;
    return <div data-testid="dnd-context">{props.children}</div>;
  };
  return {
    DndContext,
    closestCenter: vi.fn(),
    useSensor: vi.fn((SensorCtor: any) => ({ SensorCtor })),
    useSensors: vi.fn((...args: any[]) => args),
    MouseSensor: function MouseSensor() {},
    TouchSensor: function TouchSensor() {},
    KeyboardSensor: function KeyboardSensor() {},
  };
});

vi.mock("@dnd-kit/modifiers", () => ({
  restrictToHorizontalAxis: vi.fn(),
}));

vi.mock("@dnd-kit/sortable", () => {
  const arrayMove = (arr: any[], from: number, to: number) => {
    const copy = arr.slice();
    const [item] = copy.splice(from, 1);
    copy.splice(to, 0, item);
    return copy;
  };
  const SortableContext = (props: any) => (
    <div data-testid="sortable-context" data-items={JSON.stringify(props.items)}>
      {props.children}
    </div>
  );
  const horizontalListSortingStrategy = vi.fn();
  return { arrayMove, SortableContext, horizontalListSortingStrategy };
});

// ---- Import after mocks
import Table, {
  TableHeader,
  TableHeaderRow,
  TableBody,
  TableBodyRow,
  TableCell,
  TableFooter,
} from "./Table";

function Provider({
  columnOrder,
  setColumnOrder,
  children,
}: {
  columnOrder: string[];
  setColumnOrder: (updater: (prev: string[]) => string[]) => void;
  children: React.ReactNode;
}) {
  return (
    <TableContext.Provider value={{ columnOrder, setColumnOrder }}>
      {children}
    </TableContext.Provider>
  );
}

describe("<Table />", () => {
  let onScroll: (e: React.UIEvent) => void;
  let tableRef: React.RefObject<HTMLDivElement>;

  beforeEach(() => {
    onScroll = vi.fn();
    tableRef = React.createRef<HTMLDivElement>();
    latestDndProps = null;
  });

  it("renders header, body, and footer correctly (order-agnostic)", () => {
    const setColumnOrder = vi.fn();

    render(
      <Provider columnOrder={["colA", "colB"]} setColumnOrder={setColumnOrder}>
        <Table onScroll={onScroll} tableContainerRef={tableRef}>
          <TableFooter>
            <span>footer-content</span>
          </TableFooter>
          <TableBody style={{}}>
            <TableBodyRow ref={vi.fn()} dataIndex={0}>
              <TableCell style={{}}>row1-col1</TableCell>
              <TableCell style={{}}>row1-col2</TableCell>
            </TableBodyRow>
          </TableBody>
          <TableHeader>
            <TableHeaderRow>
              <th>h1</th>
              <th>h2</th>
            </TableHeaderRow>
          </TableHeader>
        </Table>
      </Provider>
    );

    const table = screen.getByRole("table");
    expect(table.querySelector("thead")).toBeTruthy();
    expect(table.querySelector("tbody")).toBeTruthy();
    expect(screen.getByText("footer-content")).toBeInTheDocument();
  });

  it("wires onScroll and attaches ref", () => {
    const setColumnOrder = vi.fn();

    render(
      <Provider columnOrder={["c1"]} setColumnOrder={setColumnOrder}>
        <Table onScroll={onScroll} tableContainerRef={tableRef}>
          <TableHeader>
            <TableHeaderRow>
              <th>H</th>
            </TableHeaderRow>
          </TableHeader>
          <TableBody style={{}}>
            <TableBodyRow ref={vi.fn()} dataIndex={0}>
              <TableCell style={{}}>cell</TableCell>
            </TableBodyRow>
          </TableBody>
        </Table>
      </Provider>
    );

    const table = screen.getByRole("table");
    const scrollDiv = table.parentElement as HTMLDivElement;

    expect(tableRef.current).toBe(scrollDiv);
    fireEvent.scroll(scrollDiv);
    expect(onScroll).toHaveBeenCalledTimes(1);
  });

  it("passes columnOrder into SortableContext", () => {
    const setColumnOrder = vi.fn();

    render(
      <Provider columnOrder={["col1", "col2", "col3"]} setColumnOrder={setColumnOrder}>
        <Table onScroll={onScroll} tableContainerRef={tableRef}>
          <TableHeader>
            <TableHeaderRow>
              <th>Col 1</th>
              <th>Col 2</th>
              <th>Col 3</th>
            </TableHeaderRow>
          </TableHeader>
          <TableBody style={{}}>
            <TableBodyRow ref={vi.fn()} dataIndex={0}>
              <TableCell style={{}}>c</TableCell>
            </TableBodyRow>
          </TableBody>
        </Table>
      </Provider>
    );

    const sortable = screen.getByTestId("sortable-context");
    const items = JSON.parse(sortable.getAttribute("data-items") || "[]");
    expect(items).toEqual(["col1", "col2", "col3"]);
  });

  it("reorders columns on drag end", () => {
    const setColumnOrder = vi.fn();

    render(
      <Provider columnOrder={["a", "b", "c"]} setColumnOrder={setColumnOrder}>
        <Table onScroll={onScroll} tableContainerRef={tableRef}>
          <TableHeader>
            <TableHeaderRow>
              <th>A</th>
              <th>B</th>
              <th>C</th>
            </TableHeaderRow>
          </TableHeader>
          <TableBody style={{}}>
            <TableBodyRow ref={vi.fn()} dataIndex={0}>
              <TableCell style={{}}>row</TableCell>
            </TableBodyRow>
          </TableBody>
        </Table>
      </Provider>
    );

    const { onDragEnd } = latestDndProps;
    onDragEnd({ active: { id: "a" }, over: { id: "b" } });

    expect(setColumnOrder).toHaveBeenCalledTimes(1);
    const updater = setColumnOrder.mock.calls[0][0] as (prev: string[]) => string[];
    expect(updater(["a", "b", "c"])).toEqual(["b", "a", "c"]);
  });

  it("does nothing when active.id === over.id", () => {
    const setColumnOrder = vi.fn();

    render(
      <Provider columnOrder={["x", "y"]} setColumnOrder={setColumnOrder}>
        <Table onScroll={onScroll} tableContainerRef={tableRef}>
          <TableHeader>
            <TableHeaderRow>
              <th>X</th>
              <th>Y</th>
            </TableHeaderRow>
          </TableHeader>
          <TableBody style={{}}>
            <TableBodyRow ref={vi.fn()} dataIndex={0}>
              <TableCell style={{}}>row</TableCell>
            </TableBodyRow>
          </TableBody>
          <TableFooter>f</TableFooter>
        </Table>
      </Provider>
    );

    const { onDragEnd } = latestDndProps;
    onDragEnd({ active: { id: "x" }, over: { id: "x" } });
    expect(setColumnOrder).not.toHaveBeenCalled();
  });
});
