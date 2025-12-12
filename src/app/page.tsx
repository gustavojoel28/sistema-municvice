'use client';

import { useState, useEffect } from 'react';
import { Briefcase, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useAuth, useFirestore } from '@/firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, type AuthError } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { useAuthContext } from '@/hooks/use-auth-provider';

// NOTE: The user accounts for testing are now created via the "Seed Data" button
// on the Employees page. This login page simply attempts to sign in.
// If you've cleared your database, go to the Employees page and seed the data first.

export default function LoginPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState('jefe.ti@munivice.gob.pe');
  const [password, setPassword] = useState('password');
  
  const auth = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  const { user, isLoading: isAuthLoading } = useAuthContext();

  useEffect(() => {
    if (user) {
      router.push('/dashboard');
    }
  }, [user, router]);

  if (isAuthLoading || user) {
    return (
       <div className="flex h-screen w-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const handleAuthAction = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);

    try {
      await signInWithEmailAndPassword(auth, email, password);
      router.push('/dashboard');
    } catch (error) {
      const authError = error as AuthError;
      console.error(error);
      
      let description = "Las credenciales no son correctas. Verifique el email y la contraseña.";
      if (authError.code === 'auth/user-not-found') {
        description = "Usuario no encontrado. Asegúrese de haber cargado los datos de ejemplo en la página de Empleados si es la primera vez que usa la aplicación.";
      }

      toast({
        variant: "destructive",
        title: "Error de Autenticación",
        description: description,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 bg-background">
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
            <form onSubmit={handleAuthAction} className="space-y-4">
              <div className="space-y-2 text-left">
                <Label htmlFor="email">Email</Label>
                <Input id="email" name="email" type="email" placeholder="tu@email.com" required value={email} onChange={(e) => setEmail(e.target.value)} className="text-base" />
              </div>
              <div className="space-y-2 text-left">
                <Label htmlFor="password">Contraseña</Label>
                <Input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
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
