# Marketplace Website

## Overview
Angle Bar B is a dynamic e-commerce application designed to showcase and sell products, including handcrafted leather goods, photography, and screen-printed merchandise.

The intended audience includes customers interested in purchasing products, employees responsible for assisting customers and monitoring store operations, and administrators responsible for managing products, inventory, and employee access.

The goal of this project is to refactor and expand an existing static website into a secure, database-driven e-commerce application.

Key improvements include:
- Dynamic Templating: Converted static HTML files into EJS templates to support server-side rendering (SSR).
- Authentication and Authorization: Implemented multi-role authentication with role-based permissions for administrators, employees, and customers.
- Data Validation: Integrated client-side and server-side validation to verify user input and protect data integrity.
- Shopping Features: Developed a dynamic product catalog, shopping cart, inventory reservation system, and checkout process.
- Customer Communication: Implemented a contact messaging system that allows customers to submit, view, edit, and delete eligible messages and receive responses from employees or administrators.
- Security: Implemented CSRF protection, password hashing, session-based authentication, parameterized SQL queries, and ownership verification.
- Application Architecture: Organized the application using the Model-View-Controller (MVC) design pattern and ES Modules syntax.

## LIVE APPLICATION:
Render: https://cse340-final-1.onrender.com


## Technologies 
## Backend and Server
- Node.js: JavaScript runtime environment.
- Express.js: Web application framework for routing, middleware, and request handling.
- ES Modules (ESM): Modern JavaScript module syntax using import and export statements.
- Express Session: Server-side session management.
- bcrypt: Secure password hashing and verification.
- Multer: Product image upload handling.
- OpenID Client: Google authentication integration.

## Frontend and Templating
- EJS (Embedded JavaScript): Server-side rendering template engine.
- HTML: Website structure and content.
- CSS: Website styling and responsive layouts.
- JavaScript: Client-side functionality, validation, and asynchronous requests.

## Database
- PostgreSQL: Relational database management system.
- node-postgres (pg): PostgreSQL database connection and query execution.
- connect-pg-simple: PostgreSQL-backed session storage.
- pgAdmin: Database administration and entity relationship diagram development.

## Hosting and Deployment
Render: Application hosting and deployment.
GitHub: Version control and source code management.
Git: Development history and change tracking.

## Application Features
## Product Catalog and Shopping
- Dynamic product listings organized by category.
- Individual product detail pages.
- Product pricing and inventory availability.
- Shopping cart with quantity adjustment and product removal.
- Session-based inventory reservations.
- Checkout with shipping information validation.
- Order confirmation and customer order history.

## Account Management
- Customer account registration.
- Email and password authentication.
- Google authentication.
- Secure login and logout.
- Customer profile management. 
- Password updates for password-based accounts.
- Role-specific dashboards.

## Customer Communication
- Contact form submissions.
- Customer message history.
- Editing and deleting a customer's own pending messages.
- Employee and administrator responses.
- Message status tracking.
- Restrictions on editing or deleting messages that have already received a response.

## Administrative Management
- Adding new products.
- Editing existing products.
- Deleting products.
- Uploading product images.
- Monitoring inventory and product availability.
- Viewing customer orders.
- Viewing store operational information.
- Managing employee roles.
- Responding to customer inquiries.

## User Roles and Permissions
Users can: browse products, shop and checkout, manage their own account, submit contact messages, view their own messages, edit or delete their own pending messages. 

Employees can do all that users can PLUS: view and respond to customer inquiries

Admin can do all users and employees can PLUS: manage products, and manage employees roles. 

Role-based authorization is enforced on the server through authentication and authorization middleware rather than relying solely on interface visibility.

## LOGIN ACCOUNTS
admin login: admin@email.com
employee login: employee@email.com
user login: user@email.com

password: THE ONE SUGGESTED ON THE ASSIGNMENT

## Application Architecture
The application follows the Model-View-Controller (MVC) design pattern to separate database operations, application logic, and presentation.

- Models: Handle database queries and data manipulation.
- Views: Render dynamic HTML using EJS templates.
- Controllers: Process requests, coordinate model operations, and return responses.
- Routes: Define application endpoints and connect requests to middleware and controllers.
- Middleware: Handles authentication, authorization, CSRF protection, input validation, and file uploads.
- Utilities: Provide reusable functions for session management, validation, and shopping cart operations.

The application also uses centralized error handling for invalid routes and unexpected server errors.

## Project Structure
├── README.md
├── app.js
├── server.js
├── package.json
├── package-lock.json
├── public/
│   ├── css/
│   ├── images/
│   ├── js/
│   └── uploads/
│       └── products/
└── src/
    ├── controllers/
    ├── db/
    ├── middleware/
    ├── models/
    ├── routes/
    ├── utils/
    └── views/
        ├── about/
        ├── admin/
        ├── auth/
        ├── cart/
        ├── checkout/
        ├── contact/
        ├── employee/
        ├── errors/
        ├── home/
        ├── partials/
        ├── shop/
        └── users/

## Database Design
The application uses PostgreSQL to store and manage user accounts, products, inventory reservations, orders, and customer messages.

## Database Tables
- users: Stores account information, authentication details, and user roles.
- products: Stores product information, categories, pricing, images, and stock quantities.
- inventory_reservations: Tracks products temporarily reserved by shopping cart sessions.
- orders: Stores customer orders and shipping information.
- order_items: Stores individual products, quantities, and purchase prices associated with orders.
- contact_messages: Stores customer inquiries, staff responses, message statuses, and timestamps.

## Database Relationships
- Users and Orders — One-to-Many: A user can place multiple orders.
- Orders and Order Items — One-to-Many: An order can contain multiple order items.
- Products and Order Items — One-to-Many: A product can appear in multiple order items.
- Orders and Products — Many-to-Many: Resolved through the order_items junction table.
- Products and Inventory Reservations — One-to-Many: A product can have multiple inventory reservations.
- Users and Contact Messages — One-to-Many: A registered user can submit multiple contact messages.
- Staff and Contact Messages — One-to-Many: An employee or administrator can respond to multiple customer messages.
Foreign key relationships connect related records and help maintain referential integrity.

## Entity Relationship Diagram (ERD)
The entity relationship diagram illustrates the database tables, primary keys, foreign keys, and relationships is located here:
![Entity Relationship Diagram](./public/images/docs/340finalERD.png)

## Application Workflow
## Shopping and Checkout
1: A customer browses the product catalog.
2: Products are added to the shopping cart.
3: Inventory is temporarily reserved for the customer's session.
4: The customer logs in or creates an account before completing checkout.
5: Shipping information and checkout data are validated.
6: The order is created and inventory is updated.
7: The customer receives an order confirmation and can view their order history.

## Customer Messaging
1: A customer submits an inquiry through the contact form.
2: The message is assigned a pending status.
3: An authenticated customer can view, edit, or delete their own pending messages.
4: An employee or administrator reviews and responds to the inquiry.
5: The message status changes to responded.
6: The customer can view the response and message history.

Customers cannot edit or delete messages that have already received a response.

## Security Measures
## Authentication and Password Security
- Passwords are hashed using bcrypt before being stored.
- Login credentials are validated on the server.
- Authenticated user information is maintained through server-side sessions.
- Session identifiers are regenerated following successful authentication to reduce session fixation risks.
- Google authentication uses state, nonce, and PKCE verification.

## Authorization and Access Control
- Protected routes require authenticated sessions.
- Employee and administrator routes enforce role-based permissions.
- Customer message operations verify ownership using the authenticated user's ID.
- Customers cannot modify or delete another customer's messages.
- Message editing and deletion are restricted to pending messages at the database query level.

## Cross-Site Request Forgery (CSRF) Protection
- The application implements session-based CSRF protection for state-changing requests.
- Cryptographically random CSRF tokens are associated with user sessions.
- Traditional HTML forms include hidden CSRF token fields.
- Asynchronous requests include CSRF tokens in request headers.
- Multipart product upload requests include CSRF tokens in request headers.
- Missing or invalid tokens are rejected with a 403 Forbidden response.
- New CSRF tokens are generated following session regeneration.

## SQL Injection Prevention
Database operations use parameterized SQL queries to separate user-supplied data from SQL statements.

## Input Validation
Client-side and server-side validation are used to verify submitted data.
Validation includes:
- Account registration and login information.
- Email addresses and names.
- Password requirements.
- Product and message identifiers.
- Shopping cart quantities.
- Checkout and shipping information.
- Contact message submissions and edits.
- Employee and administrator responses.
- Product stock quantities.

## Error Handling
Centralized error handling manages invalid routes and unexpected application errors.

Detailed internal error information is restricted in production to reduce unnecessary exposure of application implementation details.

## Security Testing
Manual functional and security testing was performed during development.

Tests included:
- Requests containing missing or invalid CSRF tokens.
- Requests containing valid CSRF tokens.
- CSRF token changes following authentication.
- Unauthorized attempts to access or edit another customer's message.
- Attempts to modify messages that are no longer pending.
- Empty contact message submissions.
- Product image upload requests without CSRF tokens.
- Shopping cart preservation following authentication.

These tests verify targeted security controls but do not constitute a comprehensive application security audit.

## Local Development
## Prerequisites
Node.js and npm.
PostgreSQL.
Git.
A configured PostgreSQL database.
Google OAuth credentials if Google authentication is required.

## Installation
1: Clone the project repository.
2: Navigate to the project directory.
3: Install dependencies:
    npm install
4: Configure the PostgreSQL database using the project's database schema.
5: Create a local .env file with the required environment variables.
6: Start the application:
    npm start
7: Open the application in a browser:

http://127.0.0.1:3000

Environment variables and authentication credentials should not be committed to the repository.

## Known Limitations
- Customer messages can only be edited or deleted while their status is pending.
- Guest contact submissions are not associated with a registered customer's message history.
- Product images are stored in the application's upload directory. Persistent image storage must be considered when deploying to a cloud hosting environment.
- The application uses manual functional and security testing rather than a comprehensive automated test suite.
- Additional product validation and image upload security improvements are planned.
- Additional message resolution functionality is planned.

## Future Improvements
- Allow employees and administrators to mark responded messages as resolved.
- Expand product input validation.
- Strengthen uploaded image content verification.
- Implement persistent product image storage.
- Expand automated functional and security testing.

## Project Purpose
This project was developed as part of a university web development course to demonstrate dynamic server-side rendering, relational database integration, authentication, authorization, secure application development, and MVC architecture.