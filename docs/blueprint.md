# **App Name**: MuniVice RRHH Portal

## Core Features:

- User Authentication and Roles: Implement user authentication with Laravel Breeze and define three roles (Admin, Coordinator, Employee) using middleware to control access to different parts of the application.
- Employee Management: Enable CRUD operations for employee records, including uploading PDFs for digital personnel files. Employee data includes DNI, names, position, area, hiring date, salary, and status.
- Attendance Tracking: Record employee attendance with check-in/check-out times, calculate lateness based on a defined start time (8:00 AM), and track attendance status.
- Payroll Management: Automate payroll calculations based on base salary, bonuses, and deductions. Generate PDF payslips for employees. Generative AI tool that flags any calculations that significantly deviate from previous norms for approval
- Leave Request Management: Allow employees to submit leave requests with specified types, dates, and reasons. Implement an approval workflow where the Coordinator role can approve or reject requests.
- Dashboard Overview: Display key metrics on a dashboard, including total employees, today's attendance, and pending leave requests, using cards and a Chart.js graph.

## Style Guidelines:

- Primary color: Deep blue (#003366), reflecting the institutional identity.
- Background color: Light gray (#f0f0f0) for a clean and professional look.
- Accent color: Light blue (#ADD8E6) to highlight interactive elements and important information.
- Body font: 'PT Sans', a sans-serif for readability and a modern feel.
- Headline font: 'Space Grotesk', a bold sans-serif to provide a clean but strong identity to the titles
- Use clear and consistent icons to represent different modules and actions, enhancing usability.
- Implement a sidebar for primary navigation with a contrasting dark blue background for easy access to modules.
- Incorporate subtle transitions and feedback animations to improve user engagement.