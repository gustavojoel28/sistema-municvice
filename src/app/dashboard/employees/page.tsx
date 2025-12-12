'use client';

import * as React from 'react';
import { PlusCircle } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { employees as initialEmployees } from '@/lib/data';
import type { Employee } from '@/lib/types';
import { getEmployeeColumns } from '@/components/app/employees/columns';
import { EmployeeForm } from '@/components/app/employees/employee-form';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { ReusableDataTable } from '@/components/app/reusable-data-table';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { toast } from '@/hooks/use-toast';

export default function EmployeesPage() {
  const [employees, setEmployees] = React.useState<Employee[]>(() =>
    [...initialEmployees].sort((a, b) => new Date(b.fechaIngreso).getTime() - new Date(a.fechaIngreso).getTime())
  );
  const [isFormOpen, setIsFormOpen] = React.useState(false);
  const [selectedEmployee, setSelectedEmployee] = React.useState<Employee | null>(null);
  const [isDeleteAlertOpen, setIsDeleteAlertOpen] = React.useState(false);
  const [isClient, setIsClient] = React.useState(false);

  React.useEffect(() => {
    setIsClient(true);
  }, []);
  
  const sortEmployees = (employeeList: Employee[]) =>
    [...employeeList].sort((a, b) => new Date(b.fechaIngreso).getTime() - new Date(a.fechaIngreso).getTime());


  const handleAddEmployee = (newEmployee: Omit<Employee, 'id'>) => {
    const newId = employees.reduce((maxId, emp) => Math.max(emp.id, maxId), 0) + 1;
    const employeeToAdd: Employee = {
      ...newEmployee,
      id: newId,
    };
    setEmployees(prev => sortEmployees([employeeToAdd, ...prev]));
  };

  const handleUpdateEmployee = (updatedEmployee: Employee) => {
    setEmployees(prev => sortEmployees(prev.map(emp => emp.id === updatedEmployee.id ? updatedEmployee : emp)));
  };

  const handleDeleteEmployee = () => {
    if (selectedEmployee) {
      setEmployees(prev => prev.filter(emp => emp.id !== selectedEmployee.id));
      toast({
        title: '✅ Empleado Eliminado',
        description: `El registro de ${selectedEmployee.nombres} ${selectedEmployee.apellidos} ha sido eliminado.`,
      });
    }
    setIsDeleteAlertOpen(false);
    setSelectedEmployee(null);
  };
  
  const openEditDialog = (employee: Employee) => {
    setSelectedEmployee(employee);
    setIsFormOpen(true);
  };
  
  const openDeleteAlert = (employee: Employee) => {
    setSelectedEmployee(employee);
    setIsDeleteAlertOpen(true);
  };

  const onFormClose = (isOpen: boolean) => {
    if (!isOpen) {
      setSelectedEmployee(null);
    }
    setIsFormOpen(isOpen);
  }

  const onFormSubmit = (data: Omit<Employee, 'id'> | Employee) => {
    if ('id' in data) {
      handleUpdateEmployee(data as Employee);
    } else {
      handleAddEmployee(data);
    }
  };

  const columns = getEmployeeColumns(openEditDialog, openDeleteAlert);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <h1 className="font-headline text-3xl font-bold tracking-tight">Gestión de Personal</h1>
          <p className="text-muted-foreground">Administre los legajos y datos de los empleados.</p>
        </div>
        <Dialog open={isFormOpen} onOpenChange={onFormClose}>
          <DialogTrigger asChild>
            <Button onClick={() => setSelectedEmployee(null)}>
              <PlusCircle className="mr-2 h-4 w-4" />
              Nuevo Empleado
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[625px]">
            <DialogHeader>
              <DialogTitle className="font-headline">
                {selectedEmployee ? 'Editar Datos del Empleado' : 'Registrar Nuevo Empleado'}
              </DialogTitle>
            </DialogHeader>
            {isClient && (
              <EmployeeForm 
                key={selectedEmployee?.id || 'new'}
                onFormSubmit={onFormSubmit} 
                setFormOpen={setIsFormOpen} 
                employee={selectedEmployee || undefined}
              />
            )}
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Lista de Empleados</CardTitle>
          <CardDescription>Busque y administre los empleados de la municipalidad.</CardDescription>
        </CardHeader>
        <CardContent>
           <ReusableDataTable 
            columns={columns} 
            data={employees}
            filterColumnId="nombres"
            filterPlaceholder="Filtrar por nombre o DNI..."
          />
        </CardContent>
      </Card>

      <AlertDialog open={isDeleteAlertOpen} onOpenChange={setIsDeleteAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Está seguro de que desea eliminar a este empleado?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción no se puede deshacer. Se eliminará permanentemente el registro de 
              <span className="font-bold"> {selectedEmployee?.nombres} {selectedEmployee?.apellidos}</span>.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setSelectedEmployee(null)}>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteEmployee} className="bg-destructive hover:bg-destructive/90">
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
