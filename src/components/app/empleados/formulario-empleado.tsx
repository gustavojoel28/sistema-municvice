'use client'

import * as React from 'react'
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Loader2 } from 'lucide-react';
import { useFirestore } from '@/firebase';
import { collection, doc } from 'firebase/firestore';
import { setDocumentNonBlocking } from '@/firebase/non-blocking-updates';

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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

import { toast } from '@/hooks/use-toast';
import type { Employee } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { User as UserIcon } from 'lucide-react';

const areasConfig = {
  Administración: ['Coordinadora de RRHH', 'Asistente Administrativo', 'Jefe de Administración'],
  TI: ['Jefe de TI', 'Analista de Sistemas', 'Programador Junior'],
  Logística: ['Especialista en Logística', 'Asistente de Logística', 'Jefe de Almacén'],
  'Obras Públicas': ['Jefe de Obras', 'Ingeniero Residente', 'Inspector de Obras'],
  'Servicios Sociales': ['Trabajadora Social', 'Psicólogo', 'Asistente Social'],
};

const allCargos = Object.values(areasConfig).flat();

const formSchema = z.object({
  dni: z.string().length(8, 'El DNI debe tener 8 dígitos.'),
  nombres: z.string().min(2, 'El nombre es requerido.'),
  apellidos: z.string().min(2, 'El apellido es requerido.'),
  area: z.enum(['Administración', 'TI', 'Logística', 'Obras Públicas', 'Servicios Sociales']),
  cargo: z.string().refine(value => allCargos.includes(value), { message: "Cargo inválido." }),
  fechaIngreso: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: "La fecha de ingreso es requerida.",
  }),
  salario: z.coerce.number().min(0, 'El salario no puede ser negativo.'),
  estado: z.enum(['Activo', 'Licencia', 'Inactivo']),
  avatarUrl: z.string().url().optional().or(z.literal('')),
  diasVacaciones: z.coerce.number().int().min(0).max(365),
  regimenPensionario: z.enum(['AFP', 'ONP']).optional(),
});

type FormularioEmpleadoValores = z.infer<typeof formSchema>;

type FormularioEmpleadoProps = {
  setFormOpen: (isOpen: boolean) => void;
  employee?: Employee;
};

export function FormularioEmpleado({ setFormOpen, employee }: FormularioEmpleadoProps) {
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const firestore = useFirestore();

  const form = useForm<FormularioEmpleadoValores>({
    resolver: zodResolver(formSchema),
    defaultValues: employee ? {
      ...employee,
      fechaIngreso: employee.fechaIngreso.split('T')[0], // Format for input type="date"
    } : {
      dni: '',
      nombres: '',
      apellidos: '',
      area: 'Administración',
      cargo: '',
      fechaIngreso: new Date().toISOString().split('T')[0],
      salario: 1025,
      estado: 'Activo',
      avatarUrl: '',
      diasVacaciones: 30,
      regimenPensionario: 'AFP',
    },
  });

  const avatarUrl = form.watch('avatarUrl');
  const selectedArea = form.watch('area');

  React.useEffect(() => {
    if (!employee || (employee && selectedArea !== employee.area)) {
      form.setValue('cargo', '');
    }
  }, [selectedArea, form, employee]);

  function onSubmit(values: FormularioEmpleadoValores) {
    setIsSubmitting(true);
    
    const collectionRef = collection(firestore, 'employees');
    const docId = employee?.id || doc(collectionRef).id;
    const docRef = doc(firestore, 'employees', docId);

    const dataToSubmit: Omit<Employee, 'id'> = {
      ...values,
      fechaIngreso: new Date(values.fechaIngreso).toISOString(),
    };
    
    const finalData = employee ? { ...dataToSubmit } : { id: docId, ...dataToSubmit };

    setDocumentNonBlocking(docRef, finalData, { merge: true });

    setTimeout(() => {
        setIsSubmitting(false);
        setFormOpen(false);
        toast({
            title: `✅ Éxito`,
            description: `El empleado ${values.nombres} ha sido ${employee ? 'actualizado' : 'registrado'} correctamente.`,
        });
    }, 1200); // Give a bit of time for optimistic update to show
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
  const cargos = areasConfig[selectedArea] || [];

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div className="flex items-center gap-4">
          <Avatar className="h-20 w-20">
            <AvatarImage src={avatarUrl} />
            <AvatarFallback className="text-3xl">
              {avatarUrl ? null : initials || <UserIcon size={40}/>}
            </AvatarFallback>
          </Avatar>
          <div className="grid w-full max-w-sm items-center gap-1.5">
            <FormLabel htmlFor="picture">Foto de Perfil</FormLabel>
            <Input id="picture" type="file" accept="image/*" onChange={handleAvatarChange} />
            <FormDescription>
              Seleccione una imagen para el perfil del empleado.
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
          <FormField
            control={form.control}
            name="dni"
            render={({ field }) => (
              <FormItem>
                <FormLabel>DNI</FormLabel>
                <FormControl>
                  <Input placeholder="Documento de Identidad" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="area"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Área</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccione un área" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {Object.keys(areasConfig).map(area => (
                      <SelectItem key={area} value={area}>{area}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="cargo"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Cargo</FormLabel>
                 <Select onValueChange={field.onChange} value={field.value} disabled={!selectedArea}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccione un cargo" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {cargos.map(cargo => (
                      <SelectItem key={cargo} value={cargo}>{cargo}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="salario"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Salario (PEN)</FormLabel>
                <FormControl>
                  <Input type="number" placeholder="Salario mensual" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="fechaIngreso"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Fecha de Ingreso</FormLabel>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
           <FormField
            control={form.control}
            name="diasVacaciones"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Días de Vacaciones Anuales</FormLabel>
                <FormControl>
                  <Input type="number" placeholder="Total días de vacaciones" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="estado"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Estado</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Estado del empleado" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="Activo">Activo</SelectItem>
                    <SelectItem value="Licencia">Licencia</SelectItem>
                    <SelectItem value="Inactivo">Inactivo</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="regimenPensionario"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Régimen Pensionario</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Régimen de pensión" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="AFP">AFP</SelectItem>
                    <SelectItem value="ONP">ONP</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="col-span-1 sm:col-span-2">
              <FormLabel>Legajo Digital</FormLabel>
              <div className="mt-2">
                  <label htmlFor="file-upload" className="flex w-full cursor-pointer items-center gap-2 rounded-md border-2 border-dashed border-input px-3 py-2 text-sm text-muted-foreground ring-offset-background focus-within:outline-none focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 hover:border-primary/50">
                      <span>{'Subir contrato, resoluciones, etc. (PDF)'}</span>
                  </label>
                  <Input id="file-upload" type="file" className="sr-only" accept=".pdf"/>
              </div>
              <FormDescription className="mt-1">
                  Puede subir los documentos del empleado en formato PDF.
              </FormDescription>
          </div>
        </div>
        <div className="col-span-1 flex justify-end gap-2 sm:col-span-2">
          <Button variant="ghost" type="button" onClick={() => setFormOpen(false)}>Cancelar</Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {employee ? 'Guardar Cambios' : 'Registrar Empleado'}
          </Button>
        </div>
      </form>
    </Form>
  );
}
