# Marketplace Website

## Overview

Angle Bar B is an online store created to display and sell handcrafted leather goods, photography, and screen-printed merchandise.

The website is intended for customers who want to browse and purchase products, employees who assist with store operations, and administrators who manage the website.

This project was created as part of a university web development course to turn an existing static website into a working online store using server-side rendering, database relationships, user authentication, role-based permissions, and security features.

## Live Application
https://cse340-final-1.onrender.com

## Technologies

### Backend and Server
- Node.js and Express.js — Server functionality, routing, and request handling.
- ES Modules (ESM) — Organizes JavaScript using import and export statements.
- express-session — Manages user sessions.
- bcrypt — Hashes user passwords.
- Multer — Handles product image uploads.
- OpenID Client — Supports Google login.

### Frontend
- EJS — Server-side rendering and reusable page templates.
- HTML and CSS — Website structure, styling, and responsive layouts.
- JavaScript — Client-side functionality and input validation.

### Database and Hosting
- PostgreSQL — Relational database.
- Neon — Hosts the PostgreSQL database.
- node-postgres (pg) — Connects the application to PostgreSQL.
- connect-pg-simple — Stores user sessions in PostgreSQL.
- pgAdmin — Database management and ERD creation.
- Supabase Storage — Provides persistent storage for uploaded product images.
- Render — Hosts the web application.
- Git and GitHub — Version control and source code management.

## Application Features

### Product Catalog and Shopping
- Browse products by category and view individual product details, prices, and availability.
- Add products to a shopping cart, update quantities, and remove cart items.
- Temporarily reserve inventory while products are in a customer's shopping cart.
- Complete checkout and receive an order confirmation.

### Account Management
- Register and log in using an email address and password or a Google account.
- Manage personal account information and update passwords when applicable.
- Access dashboards based on user roles and permissions.

### Product Ratings and Reviews
- Customers can submit product ratings and written reviews.
- Customers can view and edit their own reviews at any time, including after receiving a response.
- Administrators and authorized employees can respond to and moderate reviews.

### Customer Communication

Customers can submit messages through the contact form and view their message history and staff responses. Registered customers can edit or archive their own messages before receiving a response. Once a message has been answered, it can no longer be edited or archived by the customer.

### Product and Inventory Management

Authorized staff can add, edit, and archive products, upload product images, and manage inventory. Products are archived rather than permanently deleted to preserve historical order information and database relationships.

## User Roles and Permissions

### Standard User

Standard users have access to shopping, checkout, account management, order history, product reviews, and customer communication features.

### Employee

Employees have standard user access along with additional permissions assigned by an administrator. Available permissions include:

- Managing customer messages.
- Managing orders and updating order statuses.
- Moderating product reviews.
- Responding to product reviews.
- Viewing inventory.
- Managing products.
- Viewing store operations and statistics.

### Administrator

Administrators have full access to the application's management features. They can also promote standard users to employees, assign or modify employee permissions, and return employees to standard user accounts.

## Test Account Credentials

| Role          | Email              | Password |
|---------------|--------------------|----------|
| Administrator | admin@email.com    | `P****!` |
| Employee      | employee@email.com | `P****!` |
| Standard User | user@email.com     | `P****!` |

PASWORD: THE ONE SUGGESTED ON THE ASSIGNMENT

## Application Architecture

The application follows the Model-View-Controller (MVC) structure to separate database operations, application logic, and page layouts.

- Models — Handle database queries and operations.
- Views — Render pages using EJS templates and reusable partials.
- Controllers — Process requests and coordinate application functionality.
- Routes — Define application URLs and actions.
- Middleware — Handles authentication, authorization, validation, security, and file uploads.
- Utilities — Provide reusable functions throughout the application.

### Project Structure

- `public/` — CSS, JavaScript, and static images.
- `src/config/` — Application configuration.
- `src/controllers/` — Application controllers.
- `src/db/` — Database configuration and schema.
- `src/middleware/` — Security and request validation.
- `src/models/` — Database operations.
- `src/routes/` — Application routes.
- `src/utils/` — Shared utility functions.
- `src/views/` — EJS pages and partials.

```text
├── public
│   ├── css
│   ├── images
│   │   ├── about
│   │   ├── custom
│   │   ├── docs
│   │   ├── errors
│   │   ├── extras
│   │   ├── leather
│   │   ├── photography
│   │   ├── prints
│   │   ├── shop
│   │   └── social-media
│   ├── js
│   └── uploads
│       └── products
└── src
    ├── config
    ├── controllers
    ├── db
    ├── middleware
    ├── models
    ├── routes
    ├── utils
    └── views
        ├── about
        ├── admin
        ├── auth
        ├── cart
        ├── checkout
        ├── contact
        ├── dashboard
        ├── employee
        ├── errors
        ├── home
        ├── partials
        ├── shop
        └── users
```

## Database Design

The application uses a normalized PostgreSQL database with primary keys, foreign keys, and constraints to maintain relationships and data integrity.

### Database Tables

| Table                    | Purpose |
|--------------------------|--------------------------------|
| `users`                  | Account information, authentication, 
                             and user roles. 
| `products`               | Product details, categories, prices, 
                             image information, and inventory. 
| `inventory_reservations` | Products temporarily reserved in 
                             shopping carts. 
| `orders`                 | Customer orders, shipping information,
                             and current order statuses. 
| `order_items`            | Products, quantities, and purchase prices 
                             associated with orders. 
| `order_status_history`   | Records changes to order statuses. 
| `contact_messages`       | Customer messages, staff responses, and
                             message statuses. 
| `reviews`                | Customer product ratings and reviews. 
| `review_responses`       | Staff responses to product reviews. 
| `employee_permissions`   | Additional permissions assigned to
                             employees. 
| `session`                | Server-side user sessions. 

### Database Relationships

- Users and Orders — One-to-Many.
- Orders and Order Items — One-to-Many.
- Orders and Products — Many-to-Many through order items.
- Products and Inventory Reservations — One-to-Many.
- Users and Contact Messages — One-to-Many.
- Staff and Contact Messages — One-to-Many.
- Users and Reviews — One-to-Many.
- Products and Reviews — One-to-Many.
- Reviews and Review Responses — One-to-One.
- Staff and Review Responses — One-to-Many.
- Orders and Order Status History — One-to-Many.

### Entity Relationship Diagram (ERD)

The following diagram shows the database tables, primary keys, foreign keys, and relationships.

![Entity Relationship Diagram](./public/images/docs/ERD.png)

## Application Workflow

### Shopping and Checkout

1. A customer selects products and adds them to their shopping cart.
2. Inventory is temporarily reserved for the customer's shopping session.
3. The customer logs in or creates an account before completing checkout.
4. Shipping and checkout information is validated.
5. The order is saved, inventory is updated, and the customer receives an order confirmation.

### Order Processing and Status History

Administrators and authorized employees can move orders through the following stages:

1. Pending — The order has been placed.
2. Processing — The order is being prepared for shipment.
3. Shipped — The order has been shipped.
4. Delivered — The order has been completed.

Pending and processing orders may also be cancelled, restoring the purchased quantities to available inventory.

Each status change is recorded in the `order_status_history` table, including the previous status, new status, responsible user, and timestamp. Customers can view this history through their account dashboard.

Database transactions and row-level locking help maintain consistent order and inventory information.

## Security Measures

### Authentication and Authorization
- Passwords are hashed using bcrypt rather than stored as plain text.
- User authentication is managed through server-side sessions.
- Session IDs are regenerated after successful login.
- Protected routes verify user roles, employee permissions, and resource ownership.
- Google login uses state, nonce, and PKCE security checks.

### Cross-Site Request Forgery (CSRF) Protection

Randomly generated CSRF tokens are associated with user sessions and included in forms, JavaScript requests, and image uploads. Requests containing missing or invalid tokens are rejected with a 403 Forbidden error.

### Database and Input Security
- Parameterized queries help prevent SQL injection.
- Client-side and server-side validation check account information, product details, shopping cart quantities, checkout information, messages, reviews, and staff responses.
- Uploaded images are checked before being stored.

### Error Handling

A centralized error handler manages unexpected server errors and missing pages. Detailed internal error information is not displayed to users in production.

## Security Testing

Manual testing during development included:

- Valid, invalid, and missing CSRF tokens.
- Session and token regeneration after login.
- Unauthorized access to customer messages.
- Enforcement of message editing restrictions.
- Empty contact form submissions.
- Image uploads without valid security tokens.
- Shopping cart persistence after login.

These tests cover specific application features but do not represent a complete security audit.

## Local Development

### Prerequisites
- Node.js and npm.
- Git.
- A Neon-hosted or local PostgreSQL database.
- A Supabase project and storage bucket.
- Google OAuth credentials if Google login is needed.

### Installation

1. Clone the repository and open the project folder.
2. Install dependencies using `npm install`.
3. Set up PostgreSQL using the project's database schema.
4. Create a local `.env` file containing the required configuration and credentials.
5. Start the application using `npm start`.
6. Open http://127.0.0.1:3000 in a browser.

Environment variables, passwords, and private credentials should not be committed to GitHub.

## Known Limitations and Future Improvements

- Guest messages are not associated with a registered customer's message history.
- An occasional CSRF error occurred during logout testing. Subsequent tests were successful, but the exact cause has not been determined.
- Checkout does not process real payments. Payment processing is planned for future development.
- Additional product validation and image security checks are planned.
- Additional options for managing and resolving customer messages are planned.
- Testing is currently performed manually. Automated functionality and security tests are planned for future development.
