'use client'

import * as React from 'react'
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Loader2 } from 'lucide-react';
import { useFirestore } from '@/firebase';
import { doc, writeBatch } from 'firebase/firestore';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { toast } from '@/hooks/use-toast';
import type { Employee } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { User as UserIcon } from 'lucide-react';

const formSchema = z.object({
  nombres: z.string().min(2, 'El nombre es requerido.'),
  apellidos: z.string().min(2, 'El apellido es requerido.'),
  telefono: z.string().optional(),
  avatarUrl: z.string().url().optional().or(z.literal('')),
});

type FormularioPerfilValores = z.infer<typeof formSchema>;

type FormularioEditarPerfilProps = {
  setFormOpen: (isOpen: boolean) => void;
  employee: Employee;
};

export function FormularioEditarPerfil({ setFormOpen, employee }: FormularioEditarPerfilProps) {
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const firestore = useFirestore();

  const form = useForm<FormularioPerfilValores>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      nombres: employee.nombres,
      apellidos: employee.apellidos,
      telefono: employee.telefono || '',
      avatarUrl: employee.avatarUrl || '',
    },
  });

  const avatarUrl = form.watch('avatarUrl');

  async function onSubmit(values: FormularioPerfilValores) {
    setIsSubmitting(true);
    
    const employeeRef = doc(firestore, 'employees', employee.id);
    const userRef = doc(firestore, 'users', employee.id);

    try {
      const batch = writeBatch(firestore);
      
      // Update employee document
      batch.update(employeeRef, {
        nombres: values.nombres,
        apellidos: values.apellidos,
        telefono: values.telefono || '',
        avatarUrl: values.avatarUrl,
      });

      // Update user document
      batch.update(userRef, {
        displayName: `${values.nombres} ${values.apellidos}`,
        avatarUrl: values.avatarUrl,
      });

      await batch.commit();

      toast({
        title: `✅ Perfil Actualizado`,
        description: `Tus datos han sido actualizados correctamente.`,
      });

    } catch (error) {
        console.error("Error updating profile: ", error);
        toast({
            variant: 'destructive',
            title: `Error`,
            description: `No se pudo actualizar tu perfil. Inténtalo de nuevo.`,
        });
    } finally {
        setIsSubmitting(false);
        setFormOpen(false);
    }
  }

  const handleAvatarChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        form.setValue('avatarUrl', reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const initials = `${form.getValues('nombres')[0] || ''}${form.getValues('apellidos')[0] || ''}`;

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="flex items-center gap-4">
          <Avatar className="h-24 w-24">
            <AvatarImage src={avatarUrl || null} />
            <AvatarFallback className="text-3xl">
              {avatarUrl ? null : initials || <UserIcon size={40}/>}
            </AvatarFallback>
          </Avatar>
          <div className="grid w-full max-w-sm items-center gap-1.5">
            <FormLabel htmlFor="picture">Foto de Perfil</FormLabel>
            <Input id="picture" type="file" accept="image/*" onChange={handleAvatarChange} />
            <FormDescription>
              Seleccione una nueva imagen para su perfil.
            </FormDescription>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="nombres"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nombres</FormLabel>
                <FormControl>
                  <Input placeholder="Nombres completos" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="apellidos"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Apellidos</FormLabel>
                <FormControl>
                  <Input placeholder="Apellidos completos" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <FormField
            control={form.control}
            name="telefono"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Teléfono</FormLabel>
                <FormControl>
                  <Input placeholder="987 654 321" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        <div className="flex justify-end gap-2">
          <Button variant="ghost" type="button" onClick={() => setFormOpen(false)}>Cancelar</Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Guardar Cambios
          </Button>
        </div>
      </form>
    </Form>
  );
}
