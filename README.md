# 📞 Phone Number Validation – Microservices

A small microservice system that validates 6-digit phone numbers against a set of rules and stores valid registrations in MySQL. Built with **Node.js (Express)**, **MySQL**, a static frontend and **Docker Compose**.

## ✅ Validation Rules
A number is valid only if it is exactly 6 digits and:
1. It contains at least one non-zero digit
2. The sum of the first three digits equals the sum of the last three
3. The sum of digits in odd positions equals the sum of digits in even positions

## 🧩 Services

| Service | Port | Tech | Responsibility |
|---|---|---|---|
| **API** | 3000 | Node.js, Express | Validation, registration, statistics |
| **Database** | – | MySQL | Stores registrations (unique phone numbers) |
| **Frontend** | 8080 | HTML, JavaScript | Registration form and recent registrations list |

## 🔌 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/phone/validate` | Checks a number, e.g. `{ "number": "054153" }` |
| POST | `/api/registration` | Registers a user with a valid number: `{ "name", "email", "phone" }` |
| GET | `/api/phone/count` | Total number of valid phone numbers (computed once by brute force, then cached) |
| GET | `/api/registrations/recent` | Most recent registrations |

## ▶️ Run
```bash
docker-compose up --build
```
- Frontend: http://localhost:8080
- API: http://localhost:3000

> Database credentials in `docker-compose.yml` are development defaults only.

## 👩‍💻 Author
Ayşe Melek Acar – [GitHub](https://github.com/aysma1) · [LinkedIn](https://www.linkedin.com/in/ayşe-melek-acar-97457232b)
