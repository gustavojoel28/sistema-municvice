'use client';

import { useState } from 'react';
import { Briefcase, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { useFirestore } from '@/firebase';
import { useAuthContext } from '@/hooks/use-auth-provider';

export default function LoginPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('jefe.ti@munivice.gob.pe');
  const [password, setPassword] = useState('password');
  const [name, setName] = useState('');
  
  const auth = useAuth();
  const firestore = useFirestore();
  const { toast } = useToast();
  const router = useRouter();
  const { user, isLoading: isAuthLoading } = useAuthContext();

  if (isAuthLoading) {
    return (
       <div className="flex h-screen w-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (user) {
    router.push('/dashboard');
    return null;
  }

  const handleAuthAction = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);

    try {
      if (isSignUp) {
        // Sign Up
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // Create a user profile document in Firestore
        await setDoc(doc(firestore, "users", user.uid), {
          uid: user.uid,
          email: user.email,
          displayName: name,
          role: "Empleado", // Default role for new signups
          avatarUrl: ''
        });

        toast({
          title: "✅ Cuenta Creada",
          description: "Tu cuenta ha sido creada exitosamente. Ahora puedes iniciar sesión.",
        });
        setIsSignUp(false); // Switch back to login view

      } else {
        // Sign In
        await signInWithEmailAndPassword(auth, email, password);
        router.push('/dashboard');
      }
    } catch (error: any) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "Error de Autenticación",
        description: error.code === 'auth/invalid-credential' ? 'Las credenciales no son correctas.' : (error.message || "Ocurrió un error."),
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
            <CardTitle className="font-headline text-2xl">{isSignUp ? 'Crear Cuenta' : 'Iniciar Sesión'}</CardTitle>
            <CardDescription>{isSignUp ? 'Completa tus datos para registrarte' : 'Ingrese a su cuenta para acceder al portal'}</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAuthAction} className="space-y-4">
              {isSignUp && (
                <div className="space-y-2 text-left">
                  <Label htmlFor="name">Nombre Completo</Label>
                  <Input id="name" name="name" type="text" placeholder="Tu nombre" required value={name} onChange={(e) => setName(e.target.value)} />
                </div>
              )}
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
                    {isSignUp ? 'Registrando...' : 'Ingresando...'}
                  </>
                ) : (
                  isSignUp ? 'Crear Cuenta' : 'Ingresar'
                )}
              </Button>
            </form>
             <div className="mt-4 text-center">
                <Button variant="link" onClick={() => setIsSignUp(!isSignUp)}>
                  {isSignUp ? '¿Ya tienes una cuenta? Inicia Sesión' : '¿No tienes una cuenta? Regístrate'}
                </Button>
            </div>
          </CardContent>
        </Card>
        <p className="mt-4 text-xs text-muted-foreground">
          &copy; {new Date().getFullYear()} Municipalidad Distrital de Vice. Todos los derechos reservados.
        </p>
      </div>
    </main>
  );
}
