import { closestCenter, DndContext, type DragEndEvent, KeyboardSensor, MouseSensor, TouchSensor, useSensor, useSensors } from '@dnd-kit/core';
import { restrictToHorizontalAxis } from '@dnd-kit/modifiers';
import { arrayMove, horizontalListSortingStrategy, SortableContext } from '@dnd-kit/sortable';
import React from 'react';
import { TableContext } from './Context';

type props = {
    onScroll: React.UIEventHandler<EventTarget>;
    children: React.ReactNode;
    tableContainerRef: React.RefObject<HTMLDivElement | null>;
}

export const TableHeader = ({ children }: { children: React.ReactNode }) => {
  return <thead className="bg-gray-100 sticky top-0 z-10">{children}</thead>;
};

export const TableHeaderRow = ({ children }: { children: React.ReactNode }) => {
    const { columnOrder } = React.useContext(TableContext);
    
    return  (
        <SortableContext
        items={columnOrder}
        strategy={horizontalListSortingStrategy}
      >
            <tr className="w-full flex">{children}</tr>
        </SortableContext>
    );
}

export const TableBody = ({ children, style }: { children: React.ReactNode, style: object }) => {
  return <tbody className="divide-y divide-gray-700 relative w-full" style={style}>{children}</tbody>;
};

export const TableBodyRow = ({
  children,
  style,
  ref,
  dataIndex
}: {
  children: React.ReactNode;
  style?: React.CSSProperties;
  ref: React.Ref<HTMLTableRowElement>;
  dataIndex: number;
}) => {
  return (
    <tr
      className="hover:bg-gray-200 transition-colors absolute w-full flex"
      style={style}
      data-index={dataIndex} //needed for dynamic row height measurement
      ref={ref} //measure dynamic row height
    >
        {children}
    </tr>
  );
};

export const TableCell = ({ children, style } : { children: React.ReactNode, style: object }) => (
    <td
    className="px-4 py-3 flex overflow-hidden text-wrap flex-auto"
    style={style}
  >
    {children}
  </td>
)

export const TableFooter = ({ children }: { children: React.ReactNode }) => {
    return <div className="text-center">{children}</div>;
}


const Table: React.FC<props> = ({ onScroll, children, tableContainerRef }) => {
    const { setColumnOrder } = React.useContext(TableContext);

    let header: React.ReactNode = null;
    let body: React.ReactNode = null;
    let footer: React.ReactNode = null;
  
    // Separate header & body regardless of order
    React.Children.forEach(children, (child) => {
      if (!React.isValidElement(child)) return;

      if (child.type === TableHeader) {
        header = child;
      } else if (child.type === TableBody) {
        body = child;
      } else if (child.type === TableFooter) {
        footer = child;
      }
    });
  

      // reorder columns after drag & drop
  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (active && over && active.id !== over.id) {
      setColumnOrder((columnOrder) => {
        const oldIndex = columnOrder.indexOf(active.id as string);
        const newIndex = columnOrder.indexOf(over.id as string);
        return arrayMove(columnOrder, oldIndex, newIndex);
      });
    }
  }

  const sensors = useSensors(
    useSensor(MouseSensor, {}),
    useSensor(TouchSensor, {}),
    useSensor(KeyboardSensor, {})
  );

  return (
    <DndContext
      sensors={sensors}
      onDragEnd={handleDragEnd}
      collisionDetection={closestCenter}
      modifiers={[restrictToHorizontalAxis]}
    >
      <div className="min-h-screen p-6">
        <div className="h-4" />
        <div
          className="overflow-x-auto relative rounded-lg border border-gray-700 h-[600px] overflow-y-auto"
          onScroll={onScroll}
          ref={tableContainerRef}
        >
          <table className="w-full text-sm ">
            {header}
            {body}
          </table>
        </div>
        <div className="h-4" />

        {footer}

      </div>
    </DndContext>
  );
};

export default Table;