'use client';

import * as React from 'react';
import { useAuthContext } from '@/hooks/use-auth-provider';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { AlertCircle, Building, Mail, Phone, User as UserIcon, Edit } from 'lucide-react';
import { useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import type { Employee } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { FormularioEditarPerfil } from '@/components/app/perfil/formulario-editar-perfil';

const ProfileLoader = () => (
    <div className="space-y-6">
        <div className="flex flex-col items-center gap-4 md:flex-row">
            <Skeleton className="h-32 w-32 rounded-full" />
            <div className="w-full space-y-2 text-center md:text-left">
                <Skeleton className="h-9 w-1/2" />
                <Skeleton className="h-6 w-1/3" />
                <Skeleton className="h-5 w-1/4" />
            </div>
        </div>
        <Card>
            <CardHeader>
                <Skeleton className="h-8 w-48" />
                <Skeleton className="h-4 w-64" />
            </CardHeader>
            <CardContent>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {[...Array(4)].map((_, i) => (
                        <div key={i} className="flex items-center gap-3">
                            <Skeleton className="h-8 w-8 rounded" />
                            <div className="space-y-1">
                                <Skeleton className="h-4 w-24" />
                                <Skeleton className="h-5 w-32" />
                            </div>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    </div>
);


export default function PaginaPerfil() {
  const { user } = useAuthContext();
  const firestore = useFirestore();
  const [isFormOpen, setIsFormOpen] = React.useState(false);

  const employeeRef = useMemoFirebase(() => {
    if (!user?.uid) return null;
    return doc(firestore, 'employees', user.uid);
  }, [firestore, user?.uid]);
  
  const { data: employee, isLoading } = useDoc<Employee>(employeeRef);

  if (isLoading) {
    return <ProfileLoader />;
  }

  if (!employee) {
    return (
        <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>No se encontró el perfil</AlertTitle>
            <AlertDescription>
                No se encontró el perfil del empleado. Es posible que aún no se haya creado en la base de datos de empleados.
            </AlertDescription>
        </Alert>
    );
  }
  
  const { nombres, apellidos, cargo, area, telefono, avatarUrl } = employee;
  const userInitials = `${nombres?.[0] ?? ''}${apellidos?.[0] ?? ''}`;

  return (
    <div className="space-y-6">
        <div className="flex flex-col items-center gap-6 md:flex-row">
            <Avatar className="h-32 w-32 border-4 border-primary">
                <AvatarImage src={avatarUrl || null} alt={`${nombres} ${apellidos}`} />
                <AvatarFallback className="text-4xl">{userInitials}</AvatarFallback>
            </Avatar>
            <div className="flex-1 space-y-1 text-center md:text-left">
                <h1 className="font-headline text-4xl font-bold">{nombres} {apellidos}</h1>
                <p className="text-xl text-muted-foreground">{cargo}</p>
                <div className="flex items-center justify-center gap-2 pt-1 text-sm text-muted-foreground md:justify-start">
                    <Building className="h-4 w-4" />
                    <span>{area}</span>
                </div>
            </div>
             <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
                <DialogTrigger asChild>
                    <Button variant="outline">
                        <Edit className="mr-2 h-4 w-4" />
                        Editar Perfil
                    </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[525px]">
                    <DialogHeader>
                        <DialogTitle className="font-headline">Editar Mi Perfil</DialogTitle>
                    </DialogHeader>
                    <FormularioEditarPerfil setFormOpen={setIsFormOpen} employee={employee} />
                </DialogContent>
            </Dialog>
        </div>

        <Card>
            <CardHeader>
                <CardTitle className="font-headline">Información de Contacto</CardTitle>
                <CardDescription>Datos de contacto y detalles de la cuenta.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                    <div className="flex items-center gap-4">
                        <div className="rounded-lg bg-muted p-3">
                            <Mail className="h-6 w-6 text-muted-foreground" />
                        </div>
                        <div>
                            <p className="text-sm text-muted-foreground">Email</p>
                            <p className="font-medium">{user?.email}</p>
                        </div>
                    </div>
                     <div className="flex items-center gap-4">
                        <div className="rounded-lg bg-muted p-3">
                            <Phone className="h-6 w-6 text-muted-foreground" />
                        </div>
                        <div>
                            <p className="text-sm text-muted-foreground">Teléfono</p>
                            <p className="font-medium">{telefono || 'No registrado'}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="rounded-lg bg-muted p-3">
                            <UserIcon className="h-6 w-6 text-muted-foreground" />
                        </div>
                        <div>
                            <p className="text-sm text-muted-foreground">Rol de Usuario</p>
                            <p className="font-medium">{user?.role}</p>
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    </div>
  );
}
