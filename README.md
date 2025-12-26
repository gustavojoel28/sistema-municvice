# Portal de RR.HH. - MuniVice

Este proyecto es una aplicación web moderna para la gestión de Recursos Humanos, desarrollada con Next.js y Firebase. Permite administrar empleados, controlar la asistencia, gestionar planillas, procesar solicitudes de licencia y más, todo a través de una interfaz de usuario limpia y reactiva.

## Mapa de Procesos de la Entidad

Para comprender el impacto de la aplicación, es útil visualizar el mapa de procesos de la municipalidad, que se divide en tres niveles jerárquicos:

### 1. Procesos Estratégicos
Son los procesos de alto nivel que definen la dirección y los objetivos a largo plazo de la municipalidad.
-   **Planeamiento Estratégico:** Elaboración del Plan de Desarrollo Local Concertado.
-   **Presupuesto Participativo:** Involucra a la comunidad en la asignación de recursos.
-   **Gestión de la Calidad y Modernización:** Iniciativas para mejorar continuamente los servicios.

### 2. Procesos Operativos (Misionales)
Son los procesos que entregan valor directamente a los ciudadanos y cumplen con la misión principal de la municipalidad.
-   **Servicios a la Comunidad:** Limpieza pública, mantenimiento de parques y jardines, seguridad ciudadana.
-   **Desarrollo Urbano y Obras Públicas:** Emisión de licencias de construcción, ejecución de obras de infraestructura.
-   **Gestión de Trámites y Administración:** Atención al ciudadano, registro civil, gestión tributaria.

### 3. Procesos de Apoyo (Soporte)
Son los procesos internos que proporcionan los recursos y el soporte necesarios para que los procesos estratégicos y operativos funcionen eficientemente. **El Portal de RR.HH. se ubica en esta categoría.**

## Alineación del Proyecto con los Procesos de Negocio

La aplicación se enmarca dentro de los **Procesos de Apoyo** de la organización, impactando directamente en las siguientes áreas:

-   **Gestión de Personal:** Este es el núcleo de la aplicación. Los módulos desarrollados automatizan y centralizan las operaciones fundamentales de esta área:
    -   **Gestión de Empleados:** Centraliza los legajos y la información del personal.
    -   **Gestión de Asistencia:** Digitaliza el control de puntualidad, tardanzas y ausencias.
    -   **Gestión de Planillas:** Automatiza el cálculo de remuneraciones y la generación de boletas.
    -   **Gestión de Licencias:** Provee un canal formal para las solicitudes de permisos y vacaciones.

-   **Gestión de Tecnología de Información:** El proyecto en sí mismo es una manifestación de esta gestión, aplicando tecnologías modernas para resolver una necesidad de negocio. La elección del stack (Next.js, Firebase, TypeScript) asegura que la solución sea escalable, segura y mantenible a largo plazo, alineándose con una gestión tecnológica estratégica.

## Stack Tecnológico

La aplicación está construida sobre un conjunto de tecnologías modernas y robustas, seleccionadas para ofrecer una experiencia de desarrollo eficiente y un producto final de alto rendimiento.

### Frontend

| Herramienta | Propósito |
| :--- | :--- |
| **Next.js 15** | Framework principal de React para construir la aplicación. Se utiliza el **App Router** para un enrutamiento optimizado y renderizado híbrido (servidor y cliente). |
| **React 19** | Librería para construir la interfaz de usuario a través de componentes. |
| **TypeScript** | Lenguaje de programación principal, que añade tipado estático a JavaScript para un código más seguro y mantenible. |
| **Tailwind CSS** | Framework de CSS "utility-first" para un diseño rápido y personalizable. |
| **ShadCN UI** | Colección de componentes de UI reutilizables (botones, tablas, diálogos) construidos sobre Tailwind CSS, que acelera el desarrollo de la interfaz. |
| **Recharts** | Librería para la creación de gráficos y visualizaciones de datos, utilizada en el dashboard principal. |
| **Lucide React** | Set de íconos SVG, ligeros y consistentes. |

### Backend y Base de Datos

| Herramienta | Propósito |
| :--- | :--- |
| **Firebase** | Plataforma principal para todos los servicios de backend. |
| **Firestore** | Base de datos NoSQL en tiempo real para almacenar toda la información de la aplicación (empleados, asistencias, planillas, etc.). |
| **Firebase Auth** | Servicio para la autenticación de usuarios (login con email/contraseña) y gestión de sesiones. |
| **Security Rules**| El sistema de reglas de Firestore que define la lógica de seguridad y los permisos de acceso a los datos. |

### Inteligencia Artificial

| Herramienta | Propósito |
| :--- | :--- |
| **Genkit (Google AI)** | Toolkit para integrar funcionalidades de IA generativa. Se utiliza para el **análisis de anomalías en planillas** con modelos de Google como Gemini. |

### Herramientas de Desarrollo y Flujo de Trabajo

| Herramienta | Propósito |
| :--- | :--- |
| **Node.js** | Entorno de ejecución de JavaScript del lado del servidor. |
| **npm** | Gestor de paquetes para instalar y administrar las dependencias del proyecto. |
| **React Hook Form & Zod** | Dúo para la gestión y validación robusta y eficiente de formularios en toda la aplicación. |
| **Git & GitHub** | Sistema de control de versiones para el seguimiento de cambios en el código y el alojamiento del repositorio. |

## Estructura del Proyecto

El proyecto sigue la estructura recomendada por Next.js App Router:

```
/
├── src/
│   ├── app/                # Rutas y páginas de la aplicación
│   │   ├── dashboard/      # Contiene todas las páginas protegidas del panel
│   │   ├── (auth)/         # (Opcional) Rutas de autenticación
│   │   ├── layout.tsx      # Layout principal de la aplicación
│   │   └── page.tsx        # Página de inicio (login)
│   ├── components/         # Componentes reutilizables de la UI
│   │   ├── app/            # Componentes específicos de la lógica de negocio
│   │   └── ui/             # Componentes genéricos de ShadCN UI
│   ├── firebase/           # Configuración y hooks de Firebase
│   ├── hooks/              # Hooks personalizados de React
│   ├── lib/                # Funciones de utilidad, tipos y datos de ejemplo
│   └── ai/                 # Lógica de IA con Genkit (flows)
├── public/                 # Archivos estáticos (imágenes, logos)
├── docs/                   # Documentación (backend.json)
├── firestore.rules         # Reglas de seguridad de Firestore
├── package.json            # Dependencias y scripts del proyecto
└── ...                     # Otros archivos de configuración
```

## Primeros Pasos

Para ejecutar este proyecto en un entorno de desarrollo local:

1.  **Clonar el repositorio:**
    ```bash
    git clone https://github.com/gustavojoel28/sistema-municvice.git
    cd sistema-municvice
    ```

2.  **Instalar dependencias:**
    ```bash
    npm install
    ```

3.  **Ejecutar el servidor de desarrollo:**
    ```bash
    npm run dev
    ```

    La aplicación estará disponible en `http://localhost:9002`.
