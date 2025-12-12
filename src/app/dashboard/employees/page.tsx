'use client';

import * as React from 'react';
import { PlusCircle, UploadCloud, Users } from 'lucide-react';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, doc, writeBatch } from 'firebase/firestore';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { Employee } from '@/lib/types';
import { getEmployeeColumns } from '@/components/app/employees/columns';
import { EmployeeForm } from '@/components/app/employees/employee-form';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { ReusableDataTable } from '@/components/app/reusable-data-table';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { toast } from '@/hooks/use-toast';
import { deleteDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { employees as initialEmployees } from '@/lib/data';


export default function EmployeesPage() {
  const firestore = useFirestore();

  const employeesQuery = useMemoFirebase(() => collection(firestore, 'employees'), [firestore]);
  const { data: employees, isLoading } = useCollection<Employee>(employeesQuery);

  const [isFormOpen, setIsFormOpen] = React.useState(false);
  const [selectedEmployee, setSelectedEmployee] = React.useState<Employee | null>(null);
  const [isDeleteAlertOpen, setIsDeleteAlertOpen] = React.useState(false);
  const [isSeeding, setIsSeeding] = React.useState(false);
  
  const handleDeleteEmployee = () => {
    if (selectedEmployee) {
      const docRef = doc(firestore, 'employees', selectedEmployee.id);
      deleteDocumentNonBlocking(docRef);
      toast({
        title: '✅ Empleado Eliminado',
        description: `El registro de ${selectedEmployee.nombres} ${selectedEmployee.apellidos} ha sido eliminado.`,
      });
    }
    setIsDeleteAlertOpen(false);
    setSelectedEmployee(null);
  };

  const handleSeedData = async () => {
    if (!firestore) return;
    setIsSeeding(true);
  
    try {
      const batch = writeBatch(firestore);
      const employeesCollection = collection(firestore, 'employees');
  
      const userMappings: { [key: string]: string } = {
        'admin@munivice.gob.pe': 'aD1m2I3n4S5t6R7a8T9o0r',
        'rrhh@munivice.gob.pe': 'uF9O1E3j4bH2gS7k8L9P0Q',
        'jefe.ti@munivice.gob.pe': 'f6sXLJwqYVZ7NjCuJvyCXGX5qAl1',
        'empleado@munivice.gob.pe': 'eM7pL8o9Y0a1b2c3D4e5',
      };
      
      const predefinedUserIds = Object.values(userMappings);

      initialEmployees.forEach((employeeTemplate) => {
        let docRef;
        // Check if the template ID matches one of the predefined users' special IDs
        if (employeeTemplate.id === 1) { // Juan Pérez -> jefe.ti
          docRef = doc(employeesCollection, userMappings['jefe.ti@munivice.gob.pe']);
        } else if (employeeTemplate.id === 2) { // Maria Lopez -> rrhh
          docRef = doc(employeesCollection, userMappings['rrhh@munivice.gob.pe']);
        } else if (employeeTemplate.id === 'admin') { // Special case for an admin user not in the list
          docRef = doc(employeesCollection, userMappings['admin@munivice.gob.pe']);
        }
        else {
          docRef = doc(employeesCollection); // Create a new doc with a random ID
        }
        
        const finalData: Employee = {
            id: docRef.id, // Use the reference's ID
            dni: employeeTemplate.dni,
            nombres: employeeTemplate.nombres,
            apellidos: employeeTemplate.apellidos,
            cargo: employeeTemplate.cargo,
            area: employeeTemplate.area,
            fechaIngreso: employeeTemplate.fechaIngreso,
            salario: employeeTemplate.salario,
            diasVacaciones: employeeTemplate.diasVacaciones,
            estado: employeeTemplate.estado,
            avatarUrl: employeeTemplate.avatarUrl
        };
        batch.set(docRef, finalData);
      });
  
      await batch.commit();
  
      toast({
        title: '✅ Datos Cargados',
        description: 'Los empleados de ejemplo han sido cargados en Firestore.',
      });
    } catch (error) {
      console.error('Error seeding data:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'No se pudieron cargar los datos de ejemplo.',
      });
    } finally {
      setIsSeeding(false);
    }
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

  const columns = React.useMemo(() => getEmployeeColumns(openEditDialog, openDeleteAlert), []);

  const sortedEmployees = React.useMemo(() => {
    if (!employees) return [];
    return [...employees].sort((a, b) => new Date(b.fechaIngreso).getTime() - new Date(a.fechaIngreso).getTime())
  }, [employees]);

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
              <EmployeeForm 
                key={selectedEmployee?.id || 'new'}
                setFormOpen={setIsFormOpen} 
                employee={selectedEmployee || undefined}
              />
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Lista de Empleados</CardTitle>
          <CardDescription>Busque y administre los empleados de la municipalidad.</CardDescription>
        </CardHeader>
        <CardContent>
          {!isLoading && employees && employees.length === 0 && (
            <div className="flex flex-col items-center justify-center gap-4 rounded-lg border-2 border-dashed border-muted-foreground/30 p-12 text-center">
              <div className="rounded-full border border-dashed p-4">
                <Users className="h-12 w-12 text-muted-foreground" />
              </div>
              <h3 className="font-headline text-xl font-semibold tracking-tight">
                No hay empleados en la base de datos
              </h3>
              <p className="max-w-sm text-muted-foreground">
                Parece que esta es la primera vez que ejecuta la aplicación con Firestore. Puede cargar un conjunto de datos de ejemplo para comenzar.
              </p>
              <Button onClick={handleSeedData} disabled={isSeeding}>
                {isSeeding ? (
                  <><UploadCloud className="mr-2 h-4 w-4 animate-spin" />Cargando...</>
                ) : (
                  <><UploadCloud className="mr-2 h-4 w-4" />Cargar Empleados de Ejemplo</>
                )}
              </Button>
            </div>
           )}
           {(!employees || employees.length > 0) && (
              <ReusableDataTable 
                columns={columns} 
                data={sortedEmployees}
                isLoading={isLoading}
                filterColumnId="nombres"
                filterPlaceholder="Filtrar por nombre o DNI..."
              />
           )}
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
