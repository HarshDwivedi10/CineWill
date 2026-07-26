# CineWill

## Overview

CineWill is a full-stack movie ticket booking platform developed using **Spring Boot, Hibernate JPA, Spring Security, JWT, React, and MySQL**. The application provides a secure and efficient movie booking experience with real-time seat selection, user authentication, and ticket management.

A key highlight of the project is its **concurrency-safe seat locking mechanism**, which ensures that only one user can reserve a seat at a time, preventing double bookings and maintaining data consistency during high-traffic booking scenarios.

---

## Features

- Secure user authentication and authorization using Spring Security and JWT
- Browse movies, theatres, shows, and seat availability
- Real-time seat selection and ticket booking
- Concurrency-safe seat locking mechanism to prevent duplicate bookings
- Individual ticket cancellation
- Ticket exchange functionality
- RESTful API architecture
- Responsive React-based user interface
- Persistent data management using Hibernate JPA and MySQL

---

## Technology Stack

### Backend
- Java
- Spring Boot
- Spring Security
- Hibernate JPA
- JWT Authentication
- Maven

### Frontend
- React
- JavaScript
- HTML
- CSS

### Database
- MySQL

---

## Project Architecture

The application follows a client-server architecture where the React frontend communicates with the Spring Boot backend through REST APIs.

Authentication is implemented using JWT, while Hibernate JPA manages database interactions. The backend incorporates a seat locking strategy to handle concurrent booking requests, ensuring transactional consistency and preventing multiple users from booking the same seat simultaneously.

---

## Key Functionalities

### Authentication
- User registration and login
- JWT-based authentication
- Role-based authorization

### Movie Booking
- View available movies and show timings
- Select seats in real time
- Book movie tickets securely

### Ticket Management
- Cancel individual tickets
- Exchange booked tickets based on availability

### Concurrency Control
- Seat locking mechanism
- Prevention of race conditions during booking
- Consistent booking state across concurrent users

---

## Project Structure

```
backend/
    ├── controllers/
    ├── services/
    ├── repositories/
    ├── entities/
    ├── security/
    ├── dto/
    └── config/

frontend/
    ├── src/
    ├── components/
    ├── pages/
    ├── services/
    └── assets/
```

---

## Getting Started

### Prerequisites

- Java 17 or later
- Maven
- Node.js and npm
- MySQL

### Backend Setup

```bash
git clone https://github.com/<username>/CineWill.git

cd CineWill/backend

mvn clean install

mvn spring-boot:run
```

### Frontend Setup

```bash
cd frontend

npm install

npm start
```

---

## Future Enhancements

- Online payment gateway integration
- Email notifications for bookings
- Movie ratings and reviews
- Recommendation system
- Admin dashboard and analytics
- Booking history and reporting

---

## License

This project was developed for educational and learning purposes.
