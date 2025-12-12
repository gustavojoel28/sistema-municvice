'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Briefcase, Loader2 } from 'lucide-react';
import { useStore } from '@/store/app-store';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from '@/hooks/use-toast';

export default function LoginPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const { employees, setCurrentUser } = useStore();

  const handleLogin = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);

    const form = event.currentTarget;
    const dniInput = form.elements.namedItem('dni') as HTMLInputElement;
    const dni = dniInput.value;
    
    // Find user by DNI
    const userToLogin = employees.find(e => e.dni === dni);
    
    if (userToLogin) {
        const userRoleMap = {
            'Jefe de TI': 'Admin',
            'Coordinadora de RRHH': 'Coordinador RRHH',
            'Jefe de Obras': 'Jefe de Area',
        }
        const role = (userRoleMap[userToLogin.cargo as keyof typeof userRoleMap] || 'Empleado');
        
        setCurrentUser({
            id: userToLogin.id,
            name: `${userToLogin.nombres} ${userToLogin.apellidos}`,
            email: `${userToLogin.nombres.charAt(0).toLowerCase()}.${userToLogin.apellidos.split(' ')[0].toLowerCase()}@munivice.gob.pe`,
            role: role as any,
            avatar: userToLogin.avatarUrl
        });

        setTimeout(() => {
          router.push('/dashboard');
        }, 1000);

    } else {
      setTimeout(() => {
        toast({
          variant: "destructive",
          title: "Error de Autenticación",
          description: "No se encontró ningún empleado con el DNI proporcionado.",
        });
        setIsLoading(false);
      }, 500);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4">
      <div className="flex w-full max-w-sm flex-col items-center text-center">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-lg bg-primary p-3 text-primary-foreground">
            <Briefcase className="h-8 w-8" />
          </div>
          <h1 className="font-headline text-4xl font-bold text-primary">
            MuniVice
            <span className="block text-2xl font-normal text-foreground">RRHH</span>
          </h1>
        </div>

        <Card className="w-full">
          <CardHeader>
            <CardTitle className="font-headline text-2xl">Iniciar Sesión</CardTitle>
            <CardDescription>Ingrese a su cuenta para acceder al portal</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2 text-left">
                <Label htmlFor="dni">DNI</Label>
                <Input id="dni" name="dni" type="text" placeholder="Su número de DNI" required defaultValue="72345678" />
              </div>
              <div className="space-y-2 text-left">
                <Label htmlFor="password">Contraseña</Label>
                <Input id="password" type="password" required defaultValue="password" />
              </div>
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Ingresando...
                  </>
                ) : (
                  'Ingresar'
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
        <p className="mt-4 text-xs text-muted-foreground">
          &copy; {new Date().getFullYear()} Municipalidad Distrital de Vice. Todos los derechos reservados.
        </p>
      </div>
    </main>
  );
}
