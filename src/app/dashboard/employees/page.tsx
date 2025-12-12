'use client';

import * as React from 'react';
import { PlusCircle } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { employees as initialEmployees } from '@/lib/data';
import type { Employee } from '@/lib/types';
import { EmployeeDataTable } from '@/components/app/employees/employee-data-table';
import { columns } from '@/components/app/employees/columns';
import { EmployeeForm } from '@/components/app/employees/employee-form';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

export default function EmployeesPage() {
  const [employees, setEmployees] = React.useState<Employee[]>(() => 
    [...initialEmployees].sort((a, b) => new Date(b.fechaIngreso).getTime() - new Date(a.fechaIngreso).getTime())
  );
  const [isFormOpen, setIsFormOpen] = React.useState(false);

  const addEmployee = (newEmployee: Omit<Employee, 'id'>) => {
    const newId = employees.reduce((maxId, emp) => Math.max(emp.id, maxId), 0) + 1;
    const employeeToAdd: Employee = {
      ...newEmployee,
      id: newId,
    };
    setEmployees(prev => 
      [employeeToAdd, ...prev].sort((a, b) => new Date(b.fechaIngreso).getTime() - new Date(a.fechaIngreso).getTime())
    );
  };
  
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
            <h1 className="font-headline text-3xl font-bold tracking-tight">Gestión de Personal</h1>
            <p className="text-muted-foreground">Administre los legajos y datos de los empleados.</p>
        </div>
        <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
          <DialogTrigger asChild>
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" />
              Nuevo Empleado
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[625px]">
            <DialogHeader>
              <DialogTitle className="font-headline">Registrar Nuevo Empleado</DialogTitle>
            </DialogHeader>
            <EmployeeForm onFormSubmit={addEmployee} setFormOpen={setIsFormOpen} />
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Lista de Empleados</CardTitle>
          <CardDescription>Busque y administre los empleados de la municipalidad.</CardDescription>
        </CardHeader>
        <CardContent>
          <EmployeeDataTable columns={columns} data={employees} />
        </CardContent>
      </Card>
    </div>
  );
}
