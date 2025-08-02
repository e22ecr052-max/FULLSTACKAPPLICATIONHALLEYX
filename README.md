# Ecommerce Portal - Full Stack Application

A comprehensive full-stack ecommerce application with separate customer and admin portals, built with Node.js, Express, SQLite, React, and TypeScript.

## Features

### Customer Portal
- **Authentication**: Register and login with JWT-based authentication
- **Product Browsing**: View products with search, filtering, and pagination
- **Shopping Cart**: Add products to cart and manage quantities
- **Order Management**: Place orders, view order history, and track order status
- **Profile Management**: Update personal information and change password

### Admin Portal
- **Dashboard**: Overview with statistics and recent activity
- **Product Management**: Full CRUD operations with image upload support
- **Customer Management**: View, edit, block/unblock customers, and impersonate them
- **Order Management**: View, update, and manage all orders
- **Portal Customization**: Branding settings including logo, colors, and fonts

### Key Features
- **Role-based Access Control**: Separate authentication flows for customers and admins
- **Customer Impersonation**: Admins can impersonate customers for support
- **Responsive Design**: Modern UI built with Tailwind CSS
- **Real-time Updates**: Live data updates and notifications
- **Security**: JWT authentication, password hashing, and input validation

## Tech Stack

### Backend
- **Node.js** with Express.js
- **SQLite** database with SQLite3
- **JWT** for authentication
- **bcryptjs** for password hashing
- **Express Validator** for input validation
- **Multer** for file uploads
- **Helmet** and rate limiting for security

### Frontend
- **React 18** with TypeScript
- **React Router** for navigation
- **Tailwind CSS** for styling
- **Zustand** for state management
- **React Hook Form** for form handling
- **Axios** for API calls
- **Lucide React** for icons
- **React Hot Toast** for notifications

## Quick Start

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd ecommerce-portal
   ```

2. **Install dependencies**
   ```bash
   npm run install-all
   ```

3. **Setup the database**
   ```bash
   npm run setup
   ```

4. **Start the development servers**
   ```bash
   npm run dev
   ```

This will start:
- Backend server on `http://localhost:5000`
- Frontend development server on `http://localhost:3000`

### Default Credentials

#### Admin Account
- **Email**: `admin@example.com`
- **Password**: `admin123`

#### Sample Data
The setup script creates:
- 5 sample products with different price ranges
- Default portal settings
- Admin user account

## Project Structure

```
├── server/                 # Backend application
│   ├── routes/            # API route handlers
│   ├── middleware/        # Custom middleware
│   ├── utils/             # Utility functions
│   ├── uploads/           # File uploads directory
│   ├── database.sqlite    # SQLite database
│   └── setup-database.js  # Database initialization
├── client/                # Frontend React application
│   ├── src/
│   │   ├── components/    # Reusable components
│   │   ├── pages/         # Page components
│   │   ├── stores/        # Zustand state stores
│   │   └── types/         # TypeScript type definitions
│   └── public/            # Static assets
└── package.json           # Root package.json
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Customer registration
- `POST /api/auth/login` - Customer login
- `POST /api/auth/admin/login` - Admin login
- `GET /api/auth/profile` - Get current user profile

### Products
- `GET /api/products` - Get all products (with pagination/filtering)
- `GET /api/products/:id` - Get single product
- `POST /api/products` - Create product (admin only)
- `PUT /api/products/:id` - Update product (admin only)
- `DELETE /api/products/:id` - Delete product (admin only)

### Customers
- `GET /api/customers` - Get all customers (admin only)
- `GET /api/customers/:id` - Get customer details
- `POST /api/customers` - Create customer (admin only)
- `PUT /api/customers/:id` - Update customer
- `DELETE /api/customers/:id` - Delete customer (admin only)
- `POST /api/customers/:id/impersonate` - Impersonate customer (admin only)

### Orders
- `GET /api/orders` - Get orders (filtered by user role)
- `GET /api/orders/:id` - Get order details
- `POST /api/orders` - Create order
- `PUT /api/orders/:id` - Update order (admin only)
- `DELETE /api/orders/:id` - Delete order (admin only)

### Admin
- `GET /api/admin/dashboard` - Get dashboard statistics
- `GET /api/admin/profile` - Get admin profile
- `PUT /api/admin/profile` - Update admin profile
- `POST /api/admin/change-password` - Change admin password

### Settings
- `GET /api/settings` - Get all settings
- `PUT /api/settings` - Update settings (admin only)
- `POST /api/settings/reset` - Reset to defaults (admin only)

## Development

### Available Scripts

```bash
# Root level
npm run dev              # Start both frontend and backend
npm run server           # Start backend only
npm run client           # Start frontend only
npm run install-all      # Install all dependencies
npm run setup            # Setup database and install dependencies

# Backend (server/)
npm run dev              # Start with nodemon
npm run start            # Start production server
npm run setup-db         # Setup database

# Frontend (client/)
npm start                # Start development server
npm run build            # Build for production
npm test                 # Run tests
```

### Environment Variables

Create a `.env` file in the `server/` directory:

```env
NODE_ENV=development
PORT=5000
JWT_SECRET=your-super-secret-jwt-key-change-in-production
CLIENT_URL=http://localhost:3000
```

## Features in Detail

### Customer Impersonation
Admins can impersonate customers to:
- View the customer portal as that user
- Place orders on behalf of the customer
- Access customer-specific data
- Provide better customer support

The impersonation feature includes:
- Clear UI indication when impersonating
- Temporary session with limited duration
- Easy exit from impersonation mode

### Portal Customization
Admins can customize the customer portal with:
- **Logo Upload**: Custom header logo
- **Color Scheme**: Primary and secondary colors
- **Font Selection**: Custom font family
- **Dashboard Content**: Custom HTML content for the dashboard

### Security Features
- JWT-based authentication with expiration
- Password hashing with bcrypt
- Role-based access control
- Input validation and sanitization
- Rate limiting on API endpoints
- CORS configuration
- Helmet.js security headers

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support or questions, please open an issue in the repository. 