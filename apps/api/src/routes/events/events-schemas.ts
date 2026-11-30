import { HttpStatus } from "@ingestly/shared";
import {
  BatchAcceptedResponse,
  BatchEventsBody,
  EventAcceptedResponse,
  EventBody,
} from "@ingestly/shared/schemas";

import { ErrorResponse } from "@/schemas/error.ts";

export { BatchAcceptedResponse, BatchEventsBody, EventAcceptedResponse, EventBody };

/** Shown as a lock icon / "Authorize" box in the OpenAPI docs. */
export const security = [{ apiKeyAuth: [] }];

/** Responses every ingestion route can return. */
export const ingestErrorResponses = {
  [HttpStatus.BAD_REQUEST]: ErrorResponse,
  [HttpStatus.UNAUTHORIZED]: ErrorResponse,
  [HttpStatus.SERVICE_UNAVAILABLE]: ErrorResponse,
};
