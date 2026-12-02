# Marketplace Website

## Overview
Angle Bar B is an online store created to display and sell products, including handcrafted leather goods, photography, and screen-printed merchandise.

This website is intended for customers who want to browse and purchase products, employees who help customers and assist with store operations, and administrators who manage products, inventory, and employee access.

The goal of this project is to take an existing static website and turn it into a working online store that uses a database and includes security features.

Key improvements include:
- Dynamic Templates: Changed the original HTML pages to EJS templates so the website can display information from the database.
- User Accounts and Permissions: Created a login system with different levels of access for administrators, employees, and customers.
- Data Validation: Added checks in both the browser and server to make sure information entered by users is valid.
- Shopping Features: Created a product catalog, shopping cart, inventory reservation system, and checkout process.
- Customer Communication: Created a messaging system where customers can send, view, edit, and delete eligible messages and receive responses from employees or administrators.
- Security: Added security features to protect passwords, user accounts, database information, and customer messages.
- Application Organization: Organized the code using the Model-View-Controller (MVC) structure and ES Modules.

## LIVE APPLICATION:
Render: https://cse340-final-1.onrender.com


## Technologies
## Backend and Server
- Node.js: Allows JavaScript to run on the server.
- Express.js: Helps manage website routes, requests, and server functions.
- ES Modules (ESM): Allows JavaScript files to share code using import and export statements.
- Express Session: Keeps track of users while they are using the website.
- bcrypt: Protects passwords before they are saved to the database.
- Multer: Handles product image uploads.
- OpenID Client: Allows users to log in using their Google account.

## Frontend and Templating
- EJS (Embedded JavaScript): Creates web pages using information provided by the server.
- HTML: Provides the structure and content of the website.
- CSS: Controls the appearance and layout of the website on different screen sizes.
- JavaScript: Adds website functionality, checks user input, and allows information to be sent to the server without always reloading the page.

## Database
- PostgreSQL: Stores and organizes website information.
- node-postgres (pg): Connects the website to the PostgreSQL database.
- connect-pg-simple: Stores user sessions in the PostgreSQL database.
- pgAdmin: Used to manage the database and create the database relationship diagram.

## Hosting and Deployment
Render: Hosts the website and makes it available online.
GitHub: Stores and manages the project code.
Git: Keeps track of changes made to the project.

## Application Features
## Product Catalog and Shopping
- Products are displayed by category.
- Individual pages provide more information about each product.
- Customers can view product prices and availability.
- Customers can add products to their cart, change quantities, and remove items.
- Products are temporarily reserved while they are in a customer's shopping cart.
- Shipping information is checked during checkout.
- Customers receive an order confirmation and can view their previous orders.

## Account Management
- Customers can create an account.
- Customers can log in using an email address and password.
- Customers can log in using their Google account.
- Users can securely log in and log out.
- Customers can manage their profile information.
- Customers who use a password to log in can update their password.
- Different dashboards are available based on the user's role.

## Customer Communication
- Customers can send messages through the contact form.
- Customers can view their previous messages.
- Customers can edit or delete their own messages that have not been answered.
- Employees and administrators can respond to customer messages.
- Customers can see whether their messages have been answered.
- Messages cannot be edited or deleted after a response has been received.

## Administrative Management
- Adding new products.
- Editing existing products.
- Deleting products.
- Uploading product images.
- Keeping track of inventory and product availability.
- Viewing customer orders.
- Viewing information about store operations.
- Managing employee roles.
- Responding to customer questions and messages.

## User Roles and Permissions
Users can: browse products, shop and checkout, manage their own account, send contact messages, view their own messages, and edit or delete their own messages that have not been answered.

Employees can do all that users can PLUS: view and respond to customer messages.

Admin can do all that users and employees can PLUS: manage products and manage employee roles.

The server checks each user's role and permissions before allowing them to access certain pages or perform certain actions. Access is not controlled simply by hiding buttons or links on the website.

## LOGIN ACCOUNTS
- admin login: admin@email.com
- employee login: employee@email.com
- user login: user@email.com

password: THE ONE SUGGESTED ON THE ASSIGNMENT

## Application Architecture
The application uses the Model-View-Controller (MVC) structure to keep the database, website functionality, and page layouts organized and separate from each other.

- Models: Handle getting, adding, updating, and deleting information in the database.
- Views: Use EJS templates to display website pages and information.
- Controllers: Handle requests from users, work with the models, and send information back to the user.
- Routes: Determine where users are directed and what happens when they visit a page or perform an action.
- Middleware: Checks login information, user permissions, security tokens, user input, and handles file uploads.
- Utilities: Contain reusable code for managing user sessions, checking information, and handling shopping cart functions.

The application also has a shared system for handling pages that do not exist and unexpected server errors.

## Project Structure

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
The application uses PostgreSQL to store and manage user accounts, products, temporarily reserved inventory, customer orders, and customer messages.

## Database Tables
- users: Stores user account information, login information, and user roles.
- products: Stores product details, categories, prices, images, and available quantities.
- inventory_reservations: Keeps track of products that are temporarily reserved in shopping carts.
- orders: Stores customer orders and shipping information.
- order_items: Stores the individual products, quantities, and prices included in each order.
- contact_messages: Stores customer messages, staff responses, message statuses, and the dates and times associated with them.

## Database Relationships
- Users and Orders — One-to-Many: One user can place multiple orders.
- Orders and Order Items — One-to-Many: One order can contain multiple items.
- Products and Order Items — One-to-Many: One product can appear in multiple order items.
- Orders and Products — Many-to-Many: An order can contain multiple products, and a product can appear in multiple orders. These are connected through the order_items table.
- Products and Inventory Reservations — One-to-Many: One product can have multiple inventory reservations.
- Users and Contact Messages — One-to-Many: One registered user can send multiple contact messages.
- Staff and Contact Messages — One-to-Many: One employee or administrator can respond to multiple customer messages.

Foreign keys connect related information between database tables and help keep that information accurate and consistent.

## Entity Relationship Diagram (ERD)
The database relationship diagram shows the database tables, their primary and foreign keys, and how the tables are connected. It is located here:
![Entity Relationship Diagram](./public/images/docs/ERD.png)

## Application Workflow
## Shopping and Checkout
1: A customer browses the available products.
2: The customer adds products to their shopping cart.
3: The products are temporarily reserved for the customer's shopping session.
4: The customer logs in or creates an account before completing checkout.
5: The website checks the shipping and checkout information.
6: The order is saved and the available inventory is updated.
7: The customer receives an order confirmation and can view their order history.

## Customer Messaging
1: A customer sends a message using the contact form.
2: The message is marked as pending, meaning it has not been answered.
3: A logged-in customer can view, edit, or delete their own pending messages.
4: An employee or administrator reviews and responds to the message.
5: The message status changes to responded.
6: The customer can view the response and their previous messages.

Customers cannot edit or delete messages that have already received a response.

## Security Measures
## Authentication and Password Security
- Passwords are protected using bcrypt before they are saved to the database instead of being stored as plain text.
- Login information is checked on the server.
- The server uses sessions to keep track of logged-in users.
- A new session ID is created after a successful login to help prevent someone from taking advantage of an existing session.
- Google login uses state, nonce, and PKCE checks to help make sure the login process is secure.

## Authorization and Access Control
- Users must be logged in to access protected pages and functions.
- Employee and administrator pages check that the user has the correct role and permissions.
- The website checks the logged-in user's ID to make sure a customer owns the message they are trying to change.
- Customers cannot edit or delete another customer's messages.
- The database only allows customers to edit or delete messages that are still marked as pending.

## Cross-Site Request Forgery (CSRF) Protection
- The website uses CSRF protection to help prevent unauthorized requests that change information on the website.
- A secure, randomly generated security token is connected to each user's session.
- Regular HTML forms include a hidden field containing the security token.
- Requests sent through JavaScript include the security token in the request headers.
- Product image uploads also include the security token in the request headers.
- Requests with missing or incorrect security tokens are blocked with a 403 Forbidden error.
- New security tokens are created when a user's session is regenerated.

## SQL Injection Prevention
Database queries keep information entered by users separate from the database commands. This helps prevent users from entering harmful database commands through forms or other website inputs.

## Input Validation
Information entered by users is checked in both the browser and on the server to make sure it meets the website's requirements.

Validation includes:
- Account registration and login information.
- Email addresses and names.
- Password requirements.
- Product and message IDs.
- Shopping cart quantities.
- Checkout and shipping information.
- New contact messages and changes to existing messages.
- Employee and administrator responses.
- Product stock quantities.

## Error Handling
The application uses a shared system to handle pages that do not exist and unexpected website errors.

Detailed server error information is not displayed to users on the live website. This helps prevent unnecessary information about how the website works from being exposed.

## Security Testing
The website's features and security measures were manually tested during development.

Tests included:
- Sending requests with missing or incorrect CSRF security tokens.
- Sending requests with valid CSRF security tokens.
- Checking that CSRF security tokens change after logging in.
- Attempting to access or edit another customer's message without permission.
- Attempting to change messages that have already been answered.
- Attempting to submit empty contact messages.
- Attempting to upload product images without a CSRF security token.
- Checking that shopping cart items remain in the cart after logging in.

These tests were used to check specific security features. They do not cover every possible security issue that could exist within the application.

## Local Development
## Prerequisites
Node.js and npm.
PostgreSQL.
Git.
A PostgreSQL database that has been set up for the project.
Google OAuth credentials if Google login is needed.

## Installation
1: Clone the project repository.
2: Open the project folder.
3: Install the required packages:
    npm install
4: Set up the PostgreSQL database using the project's database schema.
5: Create a local .env file containing the required settings and credentials.
6: Start the application:
    npm start
7: Open the application in a browser:

http://127.0.0.1:3000

Private settings, passwords, and login credentials should not be uploaded to the GitHub repository.

## Known Limitations
- Customer messages can only be edited or deleted before they have been answered.
- Messages sent by guests are not connected to a registered customer's message history.
- Product images are saved in the application's upload folder. Render's free hosting service uses temporary storage, which means uploaded images may be lost when the website restarts or is redeployed. Permanent image storage is planned for a future commercial version of the website.
- During testing on the live website, an occasional CSRF security error occurred when logging out. Additional login and logout tests using both email and password and Google login were successful. The exact cause of the error has not been determined.
- The checkout process does not process real payments. Accepting actual payments is outside the scope of this assignment and is planned for future development.
- The website's features and security measures were tested manually instead of using a complete set of automated tests.
- Additional checks for product information and uploaded images are planned.
- Additional options for managing and resolving customer messages are planned.

## Future Improvements
- Allow employees and administrators to mark answered messages as resolved.
- Add more checks to make sure product information is valid.
- Improve security checks for uploaded images.
- Add permanent storage for product images so they are not lost when the application restarts or is redeployed.
- Add a secure payment system for processing real customer purchases.
- Investigate the occasional logout error and make any necessary corrections.
- Add more automated tests to check website functionality and security.


## Project Purpose
This project was created as part of a university web development course to demonstrate how to build a working website that uses a database, displays information from the server, manages user accounts and permissions, and includes security features.

It also demonstrates how the Model-View-Controller (MVC) structure can be used to keep the code organized and easier to manage.
