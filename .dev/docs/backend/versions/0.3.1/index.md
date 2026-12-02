# Known Issues & Engineering Guidelines

## 1. Production Failures Can Masquerade as CORS Errors

A browser CORS error does not necessarily indicate a CORS misconfiguration. Worker initialization failures, unhandled exceptions, authentication middleware, and invalid upstream responses can all produce misleading CORS symptoms.

**Recommended debugging strategy:**

- Inspect the actual HTTP status and response headers using `curl`.
- Test OPTIONS requests independently from application requests.
- Inspect Edge Function logs for initialization errors and uncaught exceptions.
- Verify that middleware does not intercept preflight requests.
- Distinguish infrastructure-level failures from application-level failures before changing CORS policies.

Never treat CORS as the root cause without verifying the underlying response.

## 2. Edge Function Reliability & Initialization

Deno Edge Functions load their dependency graph during worker initialization. A module-level exception can prevent the entire function from starting, making every route unavailable.

**Recommended practices:**

- Keep module initialization predictable and free of unnecessary side effects.
- Validate dependencies and environment variables before deployment.
- Avoid fragile runtime assumptions in shared modules.
- Ensure initialization failures are observable through structured logs.
- Keep route registration and shared dependencies explicit.

## 3. Deployment Validation & Environment Consistency

A successful deployment does not guarantee a functional application. Compilation, module initialization, runtime behavior, and external service connectivity must be validated separately.

**Recommended deployment workflow:**

1. Run the Edge Function locally using the production-equivalent environment.
2. Validate module initialization and dependency resolution.
3. Run health checks and representative API requests.
4. Verify authentication, CORS, database connectivity, and external integrations.
5. Deploy and perform post-deployment smoke tests.
6. Inspect runtime logs and verify critical application flows.

Keep development and production environment configurations consistent without exposing production secrets locally.

## 4. Observability & Root Cause Analysis

Avoid debugging production issues exclusively through browser console errors.

Prioritize:

- Structured logging with severity levels.
- Request IDs and correlation IDs across service boundaries.
- Centralized error handling with consistent response formats.
- Separate logging for initialization, application, and infrastructure failures.
- Monitoring of health checks, error rates, and response latency.

The goal is to identify the failing layer rather than repeatedly treating its visible symptoms.

## 5. Deployment Checklist

- [ ] Local initialization and runtime validation completed.
- [ ] Environment variables and secrets verified.
- [ ] Database connectivity and schema compatibility checked.
- [ ] Authentication and preflight behavior validated.
- [ ] Health and representative API endpoints tested.
- [ ] Production smoke tests completed.
- [ ] Runtime logs checked for unexpected errors.
- [ ] Rollback strategy available for failed deployments.
