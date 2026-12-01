# Marketplace Website

## Overview
The goal of this project is to refractor and expand a static website into a secure, dynamic e-commerce application. Key imporvements include: 
- Dynamic Templating: converted static html files into .ejs dynamic templates to support server-side rendering (SSR).
- Authentication and Authorization: Implemented multi-role user authentication (Admin, Employee, and Customer/Buyer) with role-based permissions. 
- Data Validation: Integrated frontend and backend validation to verify user inputs and protect server integrity
- Shopping Feature: Build a product catalog, shopping cart, and a responsive contact form
- Layout: Structured using MVC patterns and ES Modules syntax (import/export).

## Technologies 
**Backend and Server**
- Node.js - JavaScript runtime environment
- Express.js - Web application framework for routing and middleware management
- ES Modules(ESM) - Modern JavaScript module standard. 

**Frontend and Templating**
- EJS (Embedded JavaScript) - Server side rendering (SSR) template engine
- HTML / CSS /JavaScript - Client-side scripting, styling, and DOM validation

**Database**
- PostgreSQL - Relational database system.

**Hosting and Deployment**
- Render 


## Layout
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

## Database Relationships
- Users - Stores account data and role types (Admin, Employee, Customer).
- Products: Inventory details, pricing, and availability. 
- Orders/ Cart:
    - 1 : Many relationship between Users and Orders 
    - Many : Many relationship between Orders and Products (Resolved through an Order_item junction table containing product id, quantity, and price at time of purchase).
- Messages / Contact - Stores user queries submitted through the contact form. 

## Render
[View on Render](https://cse340-final-8xt5.onrender.com)

## LOGIN ACCOUNTS
admin login: admin@email.com
employee login: employee@email.com
user login: user@email.com

password: THE ONE SUGGESTED ON THE ASSIGNMENT