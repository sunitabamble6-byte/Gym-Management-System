# RFIT – Gym Management System

## 📌 Project Overview

RFIT (Revolution in Fitness) is a full-stack Gym Management System developed to simplify gym operations and improve management of members, trainers, memberships, attendance, workout plans, and payments.

The application provides role-based access for Admin, Trainers, and Members, allowing each user to access their respective functionalities.

## 🚀 Technologies Used

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| JavaScript | Frontend functionality |
| Bootstrap, CSS | UI design |
| Java | Backend programming |
| Spring Boot | REST API development |
| Spring Data JPA | Database operations |
| MySQL | Database |
| Spring Security | Application security |
| JWT | Authentication |

## ✨ Key Features

### Guest (without login)
- View Home, About Gym and Membership Plans
- Register and Login

### Admin
- Manage members and trainers
- Manage memberships and payments
- View and manage attendance
- Search, sort, and filter records
- Manage gym operations

### Trainer
- View and update own profile
- View assigned members
- Create, update and delete workout plans for own members
- Mark and update attendance for own members

### Member
- Register and log in securely
- View and update own profile
- View membership details
- View workout plans
- View attendance
- Make membership payments online and view payment history and status.

## 🔐 Security

- Login with JWT token
- Role-based authorization with Spring Security (Admin, Trainer, Member)
- Protected routes in React to restrict access to private pages based on user roles.

## 🗄️ Database

MySQL is used to store user, member, trainer, membership, attendance,membership_plan, workout plan, and payment information.
