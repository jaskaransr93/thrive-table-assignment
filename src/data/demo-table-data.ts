import { faker } from '@faker-js/faker'
import type { ColumnDef, ColumnSort, SortingState } from '@tanstack/react-table'

export type Person = {
  id: number
  firstName: string
  lastName: string
  email: string
  city: string
  registeredDate: Date
  subRows?: Person[]
}

export type PersonApiResponse = {
  data: Person[]
  meta: {
    totalRowCount: number
    start: number
  }
}

const range = (len: number) => {
  const arr: number[] = []
  for (let i = 0; i < len; i++) {
    arr.push(i)
  }
  return arr
}

const newPerson = (num: number): Person => {
  return {
    id: num,
    firstName: faker.person.firstName(),
    lastName: faker.person.lastName(),
    email: faker.internet.email(),
    city: faker.location.city(),
    registeredDate: faker.date.past(),
  }
}

export function makeData(...lens: number[]) {
  const makeDataLevel = (depth = 0): Person[] => {
    const len = lens[depth]!
    return range(len).map((index): Person => {
      return {
        ...newPerson(index),
        subRows: lens[depth + 1] ? makeDataLevel(depth + 1) : undefined,
      }
    })
  }

  return makeDataLevel()
}

const data = makeData(500)

const sortingFns = {
  basic: (a: any, b: any) => {
    if (a < b) return -1
    if (a > b) return 1
    return 0
  },
  alphanumeric: (a: string, b: string) => {
    return a.localeCompare(b, undefined, { numeric: true })
  },
  datetime: (a: Date, b: Date) => {
    return a.getTime() - b.getTime()
  },
}

const getSortingFn = (value: any) => {
  if (Object.prototype.toString.call(value) === '[object Date]') {
    return sortingFns.datetime
  }

  if (typeof value === 'string') {
    return sortingFns.alphanumeric
  }

  return sortingFns.basic;
}

export const fetchData = async (
  start: number,
  size: number,
  sorting: SortingState,
  columns: ColumnDef<Person, any>[]
) => {
  let dbData = [...data]
  if (sorting.length) {
    const sort = sorting[0] as ColumnSort
    const { id, desc } = sort as { id: keyof Person; desc: boolean }
    const column = columns.find(col => col.id === id);
    const key = column && 'accessorKey' in column && column?.accessorKey as keyof Person || id;
    const accessorFn =
      column &&
      "accessorFn" in column &&
      typeof column.accessorFn === "function"
        ? column.accessorFn
        : (row: Person) => row[key];
    
    dbData = dbData
      .map((row, index) => ({ row, index }))
      .sort((a, b) => {

      const valA = accessorFn(a.row, a.index);
      const valB = accessorFn(b.row, b.index);

      const sortingFn = getSortingFn(valA);
      return sortingFn(valA, valB) * (desc ? -1 : 1);
    }).map((item) => item.row);
  }

  return {
    data: dbData.slice(start, start + size),
    meta: {
      start,
      totalRowCount: dbData.length,
    },
  }
}