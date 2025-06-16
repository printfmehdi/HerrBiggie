# HerrBeggie Admin/Kitchen Dashboard

A real-time admin dashboard for the HerrBeggie food-ordering web application that allows kitchen staff to monitor and manage live orders.

## Features

- Real-time order updates via SignalR WebSockets
- Kanban-style order board with drag-and-drop functionality
- Order status management (Pending, Preparing, Ready, Delivered)
- Detailed order view with ingredient modifications
- Kitchen timer for tracking preparation times
- Dark mode support with localStorage persistence
- Sound notifications for new orders
- Mobile-responsive design optimized for kitchen tablets

## Tech Stack

- **Frontend**: React 18 + TypeScript, Vite, TailwindCSS
- **State Management**: TanStack Query (for server state) + Context/Reducer for UI state
- **Realtime**: SignalR WebSockets
- **Backend**: ASP.NET Core 9 Minimal APIs
- **Database**: EF Core with existing schema

## Project Structure

```
admin-dashboard/
├── src/
│   ├── assets/
│   │   ├── images/
│   │   └── sounds/
│   ├── components/
│   │   ├── Layout.tsx
│   │   └── ...
│   ├── contexts/
│   │   └── AuthContext.tsx
│   ├── hooks/
│   │   └── useOrders.ts
│   ├── pages/
│   │   ├── DashboardPage.tsx
│   │   ├── LoginPage.tsx
│   │   ├── OrderDetailPage.tsx
│   │   └── SettingsPage.tsx
│   ├── services/
│   │   ├── authService.ts
│   │   ├── orderService.ts
│   │   └── signalRService.ts
│   ├── utils/
│   │   └── formatters.ts
│   ├── App.tsx
│   ├── main.tsx
│   └── types.ts
├── backend/
│   ├── AdminOrdersEndpoints.cs
│   └── OrderHub.cs
├── public/
├── index.html
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── vite.config.ts
```

## Setup and Installation

### Prerequisites

- Node.js 18+ and npm
- .NET 9 SDK

### Frontend Setup

1. Clone the repository
2. Navigate to the admin-dashboard directory
3. Install dependencies:
   ```
   npm install
   ```
4. Start the development server:
   ```
   npm run dev
   ```

### Backend Setup

1. Add the `AdminOrdersEndpoints.cs` and `OrderHub.cs` files to your ASP.NET Core project
2. Register the endpoints and hub in your `Program.cs`:
   ```csharp
   // Register SignalR
   builder.Services.AddSignalR();
   
   // Register OrderHub as a service
   builder.Services.AddScoped<IOrderHub, OrderHub>();
   
   // In the app configuration section:
   app.MapAdminOrdersEndpoints();
   app.MapHub<OrderHub>("/hubs/order");
   ```

## Environment Variables

Create a `.env` file in the root directory with the following variables:

```
VITE_API_URL=https://your-api-url.com
VITE_SIGNALR_URL=https://your-api-url.com/hubs/order
```

## Build for Production

```
npm run build
```

The build artifacts will be stored in the `dist/` directory.

## Deployment

### Frontend Deployment

1. Build the project:
   ```
   npm run build
   ```
2. Deploy the contents of the `dist` folder to your web server

### Backend Deployment

1. Include the backend files in your ASP.NET Core project
2. Deploy your ASP.NET Core application using your preferred method (Azure, IIS, Docker, etc.)

## Testing

### Unit Tests

```
npm run test
```

### E2E Tests

```
npm run test:e2e
```

## Authentication

The dashboard uses JWT token-based authentication. Kitchen staff need to log in with their credentials to access the dashboard.

## License

This project is proprietary and confidential. Unauthorized copying, distribution, or use is strictly prohibited.

