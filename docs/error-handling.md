# Error Handling

**Status:** applies now (`AllExceptionsFilter`). Items marked *later* are planned.

## Rules

- Throw Nest exception classes (`NotFoundException`, `ConflictException`, `ForbiddenException`, `BadRequestException`) from services. Don't return `200` with an error body, and don't return `null` for "not found" for the controller to translate.
- One global exception filter (`src/common/filters/all-exceptions.filter.ts`) shapes every error. Unexpected (non-HTTP) errors are logged there once and returned as a generic `500`.
- Never expose SQL, stack traces, SDK error details or internal IDs in messages. Don't name a resource in another scope, even to explain a rejection.
- Catch errors only to add context, to translate them (for example an AWS SDK `NoSuchKey` into `NotFoundException`), or to retry or fall back. Never swallow an error silently, and don't catch just to log and rethrow.
- Log the failure with the request ID. Don't log the request body.

## Current response body

Defined by `ErrorResponseBody` in `src/common/types/error-response.types.ts`:

```json
{
  "statusCode": 404,
  "error": "NOT_FOUND",
  "message": "Cannot GET /nope",
  "path": "/nope",
  "timestamp": "2026-12-11T21:05:37.212Z"
}
```

Validation failures (400) put an array of strings in `message`.

## Later

- Add a stable machine-readable `code` for business rules (for example `REPORT_ALREADY_GENERATED`) so clients never parse messages.
- Add a `requestId` to the body and to every log line (see [logging-observability.md](logging-observability.md)).
- Changing the body shape is a breaking change: update `ErrorResponseBody`, the filter, the e2e test and any client together.
