'use client'

import { ReusableDataTable } from '@/components/app/reusable-data-table';
import type { ColumnDef } from '@tanstack/react-table';
import type { Employee } from '@/lib/types';

interface EmployeeDataTableProps {
    columns: ColumnDef<Employee>[];
    data: Employee[];
}

export function EmployeeDataTable({ columns, data }: EmployeeDataTableProps) {
    return (
        <ReusableDataTable
            columns={columns}
            data={data}
            filterColumnId="nombres"
            filterPlaceholder="Filtrar por nombre o DNI..."
        />
    )
}
