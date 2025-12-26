'use client';

import * as React from 'react';
import { PlusCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PestañasLicencias } from '@/components/app/licencias/pestañas-licencias';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { FormularioLicencia } from '@/components/app/licencias/formulario-licencia';
import { useAuthContext } from '@/hooks/use-auth-provider';


export default function PaginaLicencias() {
  const { user } = useAuthContext();
  const [isFormOpen, setIsFormOpen] = React.useState(false);
  
  if (!user) return null;

  const canRequestLeave = user.role === 'Empleado' || user.role === 'Jefe de Area';
  
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <h1 className="font-headline text-3xl font-bold tracking-tight">Licencias y Vacaciones</h1>
          <p className="text-muted-foreground">Gestione las solicitudes de vacaciones y permisos de los empleados.</p>
        </div>
        {canRequestLeave && (
          <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
            <DialogTrigger asChild>
              <Button>
                <PlusCircle className="mr-2 h-4 w-4" />
                Nueva Solicitud
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle className="font-headline">Crear Solicitud de Licencia</DialogTitle>
              </DialogHeader>
              <FormularioLicencia setFormOpen={setIsFormOpen} />
            </DialogContent>
          </Dialog>
        )}
      </div>
      
      <PestañasLicencias />
    </div>
  );
}
