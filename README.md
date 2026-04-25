# Laboratory Inventory & Equipment Management System

A production-grade, frontend-first laboratory inventory and equipment management web application for **Fr. Conceicao Rodrigues College of Engineering, Bandra** — **Department of Electronics & Computer Science**, **Academic Year 2025–26**.

> Note: The uploaded project report was available and used as the requirements source. Since no separate operational asset register was ultimately provided, the application uses **realistic sample data derived from the report structure, workflows, and role model**.

## Features

- Premium SaaS dashboard with dark navy / electric blue glassmorphism UI
- React 18 + Vite + Tailwind CSS + ShadCN-style component system
- Role-based access control for Admin, Lab In-Charge, Student, and Auditor
- Dynamic sidebar and protected routes
- Inventory management with low-stock and expiry awareness
- Equipment management with QR generation and lifecycle tracking
- Issue and return workflow with validation rules
- Budget allocation and budget validation logic
- Maintenance tracking with predictive maintenance insights
- Alerts center with dynamic notifications
- Reports and analytics with Recharts
- Student portal with request and borrowing history
- Voice search UI simulation, real-time sync simulation, theme toggle, smart restock suggestions
- LocalStorage persistence for demo continuity

## Tech Stack

- React 18
- Vite
- Tailwind CSS
- Framer Motion
- Recharts
- Lucide React
- qrcode.react
- react-hot-toast
- React Router v6
- Context API + useState

## Project Structure

```text
/lab-management-system
  /frontend
    /components
    /pages
    /context
    /data
  package.json
```

## Setup Steps

Run from the project root:

```bash
npm install
npm run dev
```

## Demo Credentials

- **Admin** — `admin@frcrce.edu.in` / `Admin@123`
- **Lab In-Charge** — `lab.incharge@frcrce.edu.in` / `Lab@123`
- **Student** — `student@frcrce.edu.in` / `Student@123`
- **Auditor** — `auditor@frcrce.edu.in` / `Audit@123`

## Screenshots

Suggested screenshots after running locally:

1. Login page
2. Admin dashboard
3. Inventory management
4. Equipment management with QR
5. Issue & return system
6. Budget allocation and analytics
7. Student portal
8. Alerts and maintenance dashboards

## Notes

- The application is fully runnable locally.
- It includes working validations, route protection, realistic seeded data, and exportable reports.
- All major modules requested in the report are implemented.
