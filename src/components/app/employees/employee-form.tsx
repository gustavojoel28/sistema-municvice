'use client'

import * as React from 'react'
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { CalendarIcon, Loader2, Upload, User as UserIcon } from 'lucide-react';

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
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { toast } from '@/hooks/use-toast';
import type { Employee } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';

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
  fechaIngreso: z.date({ required_error: 'La fecha de ingreso es requerida.' }),
  salario: z.coerce.number().min(0, 'El salario no puede ser negativo.'),
  estado: z.enum(['Activo', 'Licencia', 'Inactivo']),
  avatarUrl: z.string().url().optional().or(z.literal('')),
});

type EmployeeFormValues = z.infer<typeof formSchema>;

type EmployeeFormProps = {
  onFormSubmit: (data: Omit<Employee, 'id'> | Employee) => void;
  setFormOpen: (isOpen: boolean) => void;
  employee?: Employee;
};

export function EmployeeForm({ onFormSubmit, setFormOpen, employee }: EmployeeFormProps) {
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [fileName, setFileName] = React.useState('');

  const form = useForm<EmployeeFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: employee ? {
      ...employee,
      fechaIngreso: new Date(employee.fechaIngreso),
    } : {
      dni: '',
      nombres: '',
      apellidos: '',
      area: 'Administración',
      cargo: '',
      fechaIngreso: new Date(),
      salario: 1025,
      estado: 'Activo',
      avatarUrl: '',
    },
  });

  const avatarUrl = form.watch('avatarUrl');
  const selectedArea = form.watch('area');

  React.useEffect(() => {
    if (!employee || (employee && selectedArea !== employee.area)) {
      form.setValue('cargo', '');
    }
  }, [selectedArea, form, employee]);

  function onSubmit(values: EmployeeFormValues) {
    setIsSubmitting(true);
    setTimeout(() => {
      const dataToSubmit = employee 
        ? { ...values, id: employee.id, fechaIngreso: values.fechaIngreso.toISOString() } 
        : { ...values, fechaIngreso: values.fechaIngreso.toISOString() };
      onFormSubmit(dataToSubmit as any);
      setIsSubmitting(false);
      setFormOpen(false);
      toast({
        title: `✅ Éxito`,
        description: `El empleado ${values.nombres} ha sido ${employee ? 'actualizado' : 'registrado'} correctamente.`,
      });
    }, 1000);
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
              <FormItem className="flex flex-col">
                <FormLabel>Fecha de Ingreso</FormLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <FormControl>
                      <Button variant="outline" className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>
                        {field.value ? format(field.value, "PPP", { locale: es }) : <span>Seleccione una fecha</span>}
                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                      </Button>
                    </FormControl>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      locale={es}
                      mode="single"
                      selected={field.value}
                      onSelect={field.onChange}
                      disabled={(date) => date > new Date() || date < new Date("1900-01-01")}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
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
          <div className="col-span-1 sm:col-span-2">
              <FormLabel>Legajo Digital</FormLabel>
              <div className="mt-2">
                  <label htmlFor="file-upload" className="flex w-full cursor-pointer items-center gap-2 rounded-md border-2 border-dashed border-input px-3 py-2 text-sm text-muted-foreground ring-offset-background focus-within:outline-none focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 hover:border-primary/50">
                      <Upload className="h-4 w-4"/>
                      <span>{fileName || 'Subir contrato, resoluciones, etc. (PDF)'}</span>
                  </label>
                  <Input id="file-upload" type="file" className="sr-only" onChange={(e) => setFileName(e.target.files?.[0]?.name || '')} accept=".pdf"/>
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
