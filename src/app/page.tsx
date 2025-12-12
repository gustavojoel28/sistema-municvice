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

// Define predefined users and their roles with fixed UIDs
const predefinedUsers: { [email: string]: { uid: string, role: 'Admin' | 'Coordinador RRHH' | 'Jefe de Area' | 'Empleado', name: string } } = {
  'admin@munivice.gob.pe': { uid: 'admin_user_id_001', role: 'Admin', name: 'Administrador' },
  'rrhh@munivice.gob.pe': { uid: 'rrhh_user_id_001', role: 'Coordinador RRHH', name: 'Coordinador RRHH' },
  'jefe.ti@munivice.gob.pe': { uid: 'jefeti_user_id_001', role: 'Jefe de Area', name: 'Jefe de TI' },
  'empleado@munivice.gob.pe': { uid: 'empleado_user_id_001', role: 'Empleado', name: 'Empleado de Prueba' },
};

// Helper function to create a user with a specific UID
async function createUserWithUID(auth: any, firestore: any, email: string, password: string, userRecord: { uid: string, role: string, name: string }) {
    // This is a client-side approximation. True UID setting is a backend task.
    // For this app, we create the user, then immediately write their profile with the *intended* fixed UID.
    // The auth UID will be random, but our app logic will use the Firestore doc ID.
    // This requires a security rule adjustment to allow users to create a profile with a specific ID if they are that user.
    // A better way is a Cloud Function, but this is a client-side workaround.

    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const newUser = userCredential.user;

    // We use the PREDEFINED UID for the document ID in Firestore.
    await setDoc(doc(firestore, "users", userRecord.uid), {
        uid: userRecord.uid, // Store the fixed UID
        email: newUser.email,
        displayName: userRecord.name,
        role: userRecord.role,
        avatarUrl: ''
    });
    
    // The actual Auth UID from Firebase will be different, which is a limitation.
    // Our app uses the Firestore document as the source of truth for user profile.
    // The `useAuthContext` hook bridges this by fetching the profile using the auth UID and then using the profile data.
}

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
      if (isSignUp) {
        // Standard Sign Up for new, non-predefined users
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const newUser = userCredential.user;

        await setDoc(doc(firestore, "users", newUser.uid), {
          uid: newUser.uid,
          email: newUser.email,
          displayName: name,
          role: "Empleado", // Default role
          avatarUrl: ''
        });

        toast({
          title: "✅ Cuenta Creada",
          description: "Tu cuenta ha sido creada. Ahora puedes iniciar sesión.",
        });
        setIsSignUp(false);
      } else {
        // Sign In logic
        await signInWithEmailAndPassword(auth, email, password);
        router.push('/dashboard');
      }
    } catch (error) {
      const authError = error as AuthError;
      
      // If user doesn't exist and it's a predefined one, create it and sign in.
      if (authError.code === 'auth/invalid-credential' || authError.code === 'auth/user-not-found') {
        if (email in predefinedUsers) {
          try {
            // Since we can't set UID on the client, we create the user and their corresponding Firestore profile.
            // The Auth UID will be random, but the Firestore /users/{uid} doc will use our fixed ID.
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            const newUser = userCredential.user;
            const predefinedUser = predefinedUsers[email];
            
            // Create the user profile doc using the auth user's UID
            await setDoc(doc(firestore, "users", newUser.uid), {
              uid: predefinedUser.uid, // <-- Store our *intended* fixed UID
              email: newUser.email,
              displayName: predefinedUser.name,
              role: predefinedUser.role,
              avatarUrl: ''
            });

            // Try to sign in again after creation
            await signInWithEmailAndPassword(auth, email, password);
            router.push('/dashboard');
            return;
          } catch (creationError) {
             console.error("Error creating predefined user:", creationError);
             toast({
                variant: "destructive",
                title: "Error de Creación",
                description: "No se pudo crear la cuenta predefinida. Puede que ya exista con otra contraseña.",
            });
          }
        } else {
            // It's a genuine invalid credential error for a non-predefined user
            toast({
                variant: "destructive",
                title: "Error de Autenticación",
                description: "Las credenciales no son correctas. Verifique el email y la contraseña.",
            });
        }
      } else {
        // Handle other errors (e.g., wrong password, network issues)
        console.error(error);
        toast({
          variant: "destructive",
          title: "Error de Autenticación",
          description: authError.message || "Ocurrió un error desconocido.",
        });
      }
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
