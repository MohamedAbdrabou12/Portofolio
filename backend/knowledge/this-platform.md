---
title: About this platform (Mohamed Abdrabou.ai)
url: /engineering
---
# What Mohamed Abdrabou.ai is
Mohamed Abdrabou.ai (formerly branded MOHAMED.AI) is Mohamed Abdrabou's personal engineering platform. It is a working product, not a template: a React 19 and TypeScript front end, a FastAPI backend with PostgreSQL, real forms with rate limiting, a protected admin dashboard with email notifications, and MIRA, the assistant you are talking to. It is bilingual (English and Arabic with right-to-left layout) and has dark and light themes.

# How it was built
Mohamed is the product owner and AI workflow director of this platform. He wrote the requirements, made the product and architecture decisions, and reviewed the work. Claude Code, an AI coding assistant, implemented it under his direction, one feature per branch, with tests and a pull request for every change. Every instruction he gave is stored verbatim in the public prompt record, and the architecture can be explored on the Engineering page.

# Architecture in short
The backend is a modular FastAPI monolith with router, service and repository layers. Content lives in version-controlled JSON files that seed the database. Contact submissions are stored first and then trigger an email notification through a transactional outbox with retries. The whole stack runs in Docker Compose behind a Caddy reverse proxy, and GitHub Actions tests the backend, the frontend and the full container stack on every change.
