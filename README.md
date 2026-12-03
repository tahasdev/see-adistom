# Adistom

**A Modular Business Management & Multi-Branch POS Platform**

Adistom is a cloud-based business management platform that brings CRM, financial tracking, inventory management, and real-time restaurant operations together in a unified system.

Designed for multi-branch businesses, it provides a centralized workspace where employees can operate across different branches and roles without interrupting their sessions or switching accounts.

## The Challenge

Traditional business management and POS systems often lack the flexibility required by multi-branch operations.

An employee may work as a financial manager at the headquarters while simultaneously handling orders as a waiter or operator at another branch. In conventional SaaS architectures, switching between these responsibilities often requires separate sessions or repeated authentication.

This creates unnecessary friction in daily operations, disrupts workflows, and introduces session synchronization issues.

Businesses need more than a POS system or a digital ledger. They need a unified platform that connects customer records, financial operations, and real-time order management.

## The Solution

Adistom addresses these challenges through a modular architecture built around dynamic context switching and synchronized business operations.

### 1. Dynamic Context Switching

Employees can switch between branches and assigned roles without losing their active session.

- **JWT Synchronization:** Supabase metadata triggers, custom Hono middleware, and Drizzle ORM work together to synchronize active branch and role information with the user's JWT.
- **Session Continuity:** Context changes do not require logging out or re-authenticating.
- **Role-Based Access:** Permissions and available modules dynamically adapt to the selected branch and active role.

### 2. Real-Time Restaurant Operations

The POS infrastructure is designed around real-time communication between operational interfaces.

- **Table Management:** Live table status and availability updates.
- **Order Synchronization:** Instant order updates across waiter and kitchen interfaces.
- **WebSocket Infrastructure:** Persistent connections enable real-time communication between operational modules.

### 3. Unified Business Management

Adistom combines administrative and operational workflows within a single platform.

- **Financial Tracking:** Income, expenses, and business transactions.
- **CRM:** Customer records and relationship management.
- **Debt & Credit Tracking:** Customer balances and account tracking.
- **Inventory Management:** Centralized stock and product operations.
- **Smart Navigation:** The interface dynamically exposes relevant modules based on the user's active branch and role.

## Architecture & Technologies

The platform uses a serverless architecture designed to minimize infrastructure overhead while supporting modular development and horizontal scalability.

| Layer                   | Technologies                        |
| ----------------------- | ----------------------------------- |
| Frontend                | React, TypeScript, Astro            |
| Backend                 | Hono, Cloudflare Workers            |
| Database                | PostgreSQL (Supabase)               |
| ORM                     | Drizzle ORM                         |
| Storage                 | Cloudflare R2                       |
| Authentication          | Supabase Auth, JWT                  |
| Real-Time Communication | Supabase Realtime (Elixir, Phoenix) |

### Infrastructure

- **Serverless Execution:** Backend services run on Cloudflare Workers without requiring dedicated VPS infrastructure.
- **Object Storage:** Cloudflare R2 handles scalable file and asset storage.
- **Database Management:** PostgreSQL provides relational data management.
- **Modular Backend:** Hono provides lightweight API routing and middleware integration.

## Demo

[**Open Adistom Demo**](https://panel.adistom.com/demo)

## License

Copyright (c) 2026 Adistom. All Rights Reserved.

This software is proprietary and confidential. Unauthorized copying, modification, distribution, or use of this software, in whole or in part, is strictly prohibited without prior written permission. See [LICENSE](./LICENSE) for details.
