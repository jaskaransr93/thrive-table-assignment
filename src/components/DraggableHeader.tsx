import type { Person } from "@/data/demo-table-data";
import { flexRender, type Header } from "@tanstack/react-table";
import type { CSSProperties } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { EllipsisVerticalIcon, ArrowDownIcon, ArrowUpIcon } from '@heroicons/react/24/solid'


const DraggableTableHeader = ({
  header,
}: {
  header: Header<Person, unknown>;
}) => {
  const { attributes, isDragging, listeners, setNodeRef, transform } =
    useSortable({
      id: header.column.id,
    });

  const style: CSSProperties = {
    opacity: isDragging ? 0.8 : 1,
    position: "relative",
    transform: CSS.Translate.toString(transform), // translate instead of transform to avoid squishing
    transition: "width transform 0.2s ease-in-out",
    whiteSpace: "nowrap",
    width: header.column.getSize(),
    zIndex: isDragging ? 1 : 0,
  };

  return (
    <th colSpan={header.colSpan} ref={setNodeRef} style={style} className="px-4 py-3 text-left flex-auto">
      {header.isPlaceholder ? null : (
        <div
          {...{
            className: ["flex items-center justify-between gap-2", header.column.getCanSort()
              ? "cursor-pointer select-none transition-colors"
              : ""].join(" "),
            onClick: header.column.getToggleSortingHandler(),
          }}
        >
          <div className="font-semibold text-gray-800 flex gap-2">
            {flexRender(header.column.columnDef.header, header.getContext())}
            {{
                asc: <ArrowDownIcon className="w-5 h-5 text-gray-500 hover:text-gray-700 transition-colors"  />,
                desc: <ArrowUpIcon  className="w-5 h-5 text-gray-500 hover:text-gray-700 transition-colors" />,
            }[header.column.getIsSorted() as string] ?? null}
          </div>
          <button {...attributes} {...listeners}>
            <EllipsisVerticalIcon className="w-6 h-6 text-gray-500 hover:text-gray-700 transition-colors" />
          </button>
        </div>
      )}
    </th>
  );
};

export default DraggableTableHeader;
