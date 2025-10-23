# User Authentication Backend with Express.js and PostgreSQL

A complete, secure user authentication backend service with role-based access control (RBAC) built with Express.js and PostgreSQL. This boilerplate provides a solid foundation for building scalable microservices architectures.

## Features

- 🔐 **Secure Authentication**: JWT-based authentication with access and refresh tokens
- 🔒 **Password Security**: bcrypt hashing with salt rounds for secure password storage
- 👥 **Role-Based Access Control**: Comprehensive RBAC system with users, roles, and permissions
- 🛡️ **Security Middleware**: Helmet, CORS, rate limiting, and input validation
- 📝 **Structured Logging**: Winston-based logging for production-ready monitoring
- ✅ **Input Validation**: Joi schema validation for all API endpoints
- 🚀 **Production Ready**: Graceful shutdown, error handling, and health checks
- 🧪 **Testing**: Jest and Supertest for comprehensive API testing

## Tech Stack

- **Backend**: Node.js, Express.js
- **Database**: PostgreSQL
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcryptjs
- **Validation**: Joi
- **Logging**: Winston
- **Security**: Helmet, CORS, express-rate-limit
- **Testing**: Jest, Supertest

## Database Schema

The system uses the following PostgreSQL tables:

- `users` - User accounts with authentication details
- `roles` - User roles (admin, manager, user, etc.)
- `user_roles` - Many-to-many relationship between users and roles
- `permissions` - System permissions
- `role_permissions` - Many-to-many relationship between roles and permissions
- `user_sessions` - Refresh token storage for secure session management

## Quick Start

### Prerequisites

- Node.js (v14 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

### Installation

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd user-auth-backend
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Set up environment variables**

   ```bash
   cp .env.example .env
   ```

   Edit `.env` with your configuration:

   ```env
   # Database Configuration
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=user_auth_db
   DB_USER=your_db_user
   DB_PASSWORD=your_db_password

   # JWT Configuration
   JWT_SECRET=your_super_secret_jwt_key_here_make_it_long_and_secure
   JWT_ACCESS_TOKEN_EXPIRY=15m
   JWT_REFRESH_TOKEN_EXPIRY=7d

   # Server Configuration
   PORT=3000
   NODE_ENV=development

   # Logging
   LOG_LEVEL=info
   ```

4. **Set up PostgreSQL database**

   ```bash
   # Create database
   createdb user_auth_db

   # Run migrations
   npm run migrate
   ```

5. **Start the server**

   ```bash
   # Development mode with auto-restart
   npm run dev

   # Production mode
   npm start
   ```

The server will start on `http://localhost:3000`

## API Documentation

### Authentication Endpoints

#### Register User

```http
POST /api/auth/register
Content-Type: application/json

{
  "username": "johndoe",
  "email": "john@example.com",
  "password": "SecurePass123!",
  "fullName": "John Doe",
  "phone": "+1234567890"
}
```

#### Login

```http
POST /api/auth/login
Content-Type: application/json

{
  "usernameOrEmail": "johndoe",
  "password": "SecurePass123!"
}
```

#### Refresh Token

```http
POST /api/auth/refresh
Content-Type: application/json

{
  "refreshToken": "your_refresh_token_here"
}
```

#### Get Current User

```http
GET /api/auth/me
Authorization: Bearer your_access_token_here
```

#### Logout

```http
POST /api/auth/logout
Authorization: Bearer your_access_token_here
Content-Type: application/json

{
  "refreshToken": "your_refresh_token_here"
}
```

### User Management Endpoints

#### Get All Users (Admin only)

```http
GET /api/users?limit=10&offset=0
Authorization: Bearer your_access_token_here
```

#### Get User by ID

```http
GET /api/users/1
Authorization: Bearer your_access_token_here
```

#### Update User

```http
PUT /api/users/1
Authorization: Bearer your_access_token_here
Content-Type: application/json

{
  "fullName": "Updated Name",
  "phone": "+1987654321"
}
```

#### Delete User (Admin only)

```http
DELETE /api/users/1
Authorization: Bearer your_access_token_here
```

### Role Management Endpoints (Admin only)

#### Get All Roles

```http
GET /api/roles
Authorization: Bearer your_access_token_here
```

#### Create Role

```http
POST /api/roles
Authorization: Bearer your_access_token_here
Content-Type: application/json

{
  "roleName": "moderator",
  "description": "Content moderator role"
}
```

#### Assign Permission to Role

```http
POST /api/roles/1/permissions
Authorization: Bearer your_access_token_here
Content-Type: application/json

{
  "permissionId": 1
}
```

### Permission Management Endpoints (Admin only)

#### Get All Permissions

```http
GET /api/permissions
Authorization: Bearer your_access_token_here
```

#### Create Permission

```http
POST /api/permissions
Authorization: Bearer your_access_token_here
Content-Type: application/json

{
  "permissionName": "content.edit",
  "description": "Edit content permission"
}
```

## Testing

Run the test suite:

```bash
npm test
```

The tests include:

- Authentication flow (register, login, refresh, logout)
- Authorization middleware
- Input validation
- Error handling
- Health check endpoint

## Security Features

- **Password Requirements**: Minimum 8 characters with uppercase, lowercase, and numbers
- **JWT Tokens**: Short-lived access tokens (15 minutes) and longer refresh tokens (7 days)
- **Rate Limiting**: 100 requests per 15 minutes, stricter limits for auth endpoints
- **CORS**: Configurable cross-origin resource sharing
- **Helmet**: Security headers for production
- **Input Sanitization**: XSS protection and SQL injection prevention
- **Session Management**: Secure refresh token storage and cleanup

## Project Structure

```
user-auth-backend/
├── src/
│   ├── config/
│   │   └── database.js          # Database connection configuration
│   ├── controllers/
│   │   ├── authController.js    # Authentication endpoints
│   │   ├── userController.js    # User management endpoints
│   │   ├── roleController.js    # Role management endpoints
│   │   └── permissionController.js # Permission management endpoints
│   ├── middleware/
│   │   ├── auth.js              # Authentication & authorization middleware
│   │   ├── validation.js        # Input validation middleware
│   │   └── errorHandler.js      # Global error handling
│   ├── models/
│   │   ├── userModel.js         # User database operations
│   │   ├── roleModel.js         # Role database operations
│   │   ├── permissionModel.js   # Permission database operations
│   │   └── sessionModel.js      # Session database operations
│   ├── routes/
│   │   ├── auth.js              # Authentication routes
│   │   ├── users.js             # User management routes
│   │   ├── roles.js             # Role management routes
│   │   └── permissions.js       # Permission management routes
│   ├── services/
│   │   └── authService.js       # Authentication business logic
│   ├── utils/
│   │   └── logger.js            # Logging utility
│   ├── app.js                   # Express app configuration
│   └── server.js                # Server entry point
├── scripts/
│   └── migrate.js               # Database migration script
├── tests/
│   └── auth.test.js             # API tests
├── .env.example                 # Environment variables template
├── package.json                 # Dependencies and scripts
└── README.md                    # This file
```

## Environment Variables

| Variable                   | Description                           | Default      |
| -------------------------- | ------------------------------------- | ------------ |
| `DB_HOST`                  | PostgreSQL host                       | localhost    |
| `DB_PORT`                  | PostgreSQL port                       | 5432         |
| `DB_NAME`                  | Database name                         | user_auth_db |
| `DB_USER`                  | Database user                         | -            |
| `DB_PASSWORD`              | Database password                     | -            |
| `JWT_SECRET`               | JWT signing secret                    | -            |
| `JWT_ACCESS_TOKEN_EXPIRY`  | Access token expiry                   | 15m          |
| `JWT_REFRESH_TOKEN_EXPIRY` | Refresh token expiry                  | 7d           |
| `PORT`                     | Server port                           | 3000         |
| `NODE_ENV`                 | Environment (development/production)  | development  |
| `LOG_LEVEL`                | Logging level (error/warn/info/debug) | info         |

## API Response Format

All API responses follow a consistent format:

**Success Response:**

```json
{
  "success": true,
  "message": "Operation successful",
  "data": {
    // Response data
  }
}
```

**Error Response:**

```json
{
  "success": false,
  "error": "Error message",
  "details": ["Validation error details"]
}
```

## Health Check

The API includes a health check endpoint:

```http
GET /health
```

Returns server status, timestamp, and environment information.

## Logging

The application uses Winston for structured logging. Logs are written to:

- Console (development)
- `logs/all.log` (all logs)
- `logs/error.log` (errors only)

Log levels: error, warn, info, http, debug

## Production Deployment

1. Set `NODE_ENV=production` in environment variables
2. Use a process manager like PM2
3. Set up reverse proxy (nginx)
4. Configure SSL/TLS
5. Set up log rotation
6. Use environment-specific database credentials
7. Implement monitoring and alerting

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass
6. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For questions or issues, please create an issue in the repository or contact the development team.
