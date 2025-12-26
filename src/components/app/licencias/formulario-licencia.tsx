'use client';

import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Loader2 } from 'lucide-react';
import { useFirestore } from '@/firebase';
import { collection, doc } from 'firebase/firestore';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { useAuthContext } from '@/hooks/use-auth-provider';

import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';

const formSchema = z.object({
  tipo: z.enum(['Vacaciones', 'Permiso']),
  fechaInicio: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: "La fecha de inicio es requerida.",
  }),
  fechaFin: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: "La fecha de fin es requerida.",
  }),
  motivo: z.string().min(10, 'El motivo debe tener al menos 10 caracteres.'),
}).refine(data => {
    if (data.fechaInicio && data.fechaFin) {
        return new Date(data.fechaFin) >= new Date(data.fechaInicio);
    }
    return true;
}, {
  message: 'La fecha de fin no puede ser anterior a la fecha de inicio.',
  path: ['fechaFin'],
});

type FormularioLicenciaValores = z.infer<typeof formSchema>;

type FormularioLicenciaProps = {
  setFormOpen: (isOpen: boolean) => void;
};

export function FormularioLicencia({ setFormOpen }: FormularioLicenciaProps) {
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const firestore = useFirestore();
  const { user } = useAuthContext();

  const form = useForm<FormularioLicenciaValores>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      tipo: 'Permiso',
      motivo: '',
      fechaInicio: new Date().toISOString().split('T')[0],
      fechaFin: new Date().toISOString().split('T')[0],
    },
  });

  function onSubmit(values: FormularioLicenciaValores) {
    if (!user) {
        toast({ variant: 'destructive', title: 'Error', description: 'Debe iniciar sesión para crear una solicitud.' });
        return;
    }
    setIsSubmitting(true);

    const collectionRef = collection(firestore, 'leave_requests');
    
    const newRequest = {
        ...values,
        fechaInicio: new Date(values.fechaInicio).toISOString(),
        fechaFin: new Date(values.fechaFin).toISOString(),
        employeeId: user.uid,
        estado: 'Pendiente',
    };

    addDocumentNonBlocking(collectionRef, newRequest);

    setTimeout(() => {
        setIsSubmitting(false);
        setFormOpen(false);
        toast({
            title: '✅ Solicitud Enviada',
            description: 'Su solicitud ha sido registrada y está pendiente de aprobación.',
        });
    }, 1200);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="tipo"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Tipo de Solicitud</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger><SelectValue placeholder="Seleccione un tipo" /></SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="Permiso">Permiso</SelectItem>
                  <SelectItem value="Vacaciones">Vacaciones</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="fechaInicio"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Fecha de Inicio</FormLabel>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="fechaFin"
            render={({ field }) => (
               <FormItem>
                <FormLabel>Fecha de Fin</FormLabel>
                <FormControl>
                  <Input type="date" {...field} min={form.watch('fechaInicio')} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <FormField
          control={form.control}
          name="motivo"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Motivo</FormLabel>
              <FormControl>
                <Textarea placeholder="Explique brevemente el motivo de su solicitud..." {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="flex justify-end gap-2">
          <Button variant="ghost" type="button" onClick={() => setFormOpen(false)}>Cancelar</Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Enviar Solicitud
          </Button>
        </div>
      </form>
    </Form>
  );
}
