// Tests for the Gemini retry decision and friendly error mapping. Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { isThinkingConfigError, scanErrorCode, shouldRetry } from "./scanErrors.ts";

test("429, 503 and 404 move on to the next fallback model", () => {
  assert.equal(shouldRetry(429, "Resource has been exhausted"), "next-model");
  assert.equal(shouldRetry(503, "The model is overloaded"), "next-model");
  assert.equal(shouldRetry(404, "models/x is not found"), "next-model");
});

test("400 about thinkingConfig / thinking budget retries without thinkingConfig", () => {
  assert.equal(
    shouldRetry(400, "Unknown name \"thinkingConfig\" at 'generation_config': Cannot find field."),
    "retry-without-thinking"
  );
  assert.equal(shouldRetry(400, "Thinking budget is not supported for this model."), "retry-without-thinking");
  assert.equal(shouldRetry(400, "thinking_budget must be > 0"), "retry-without-thinking");
});

test("any other 400 stops immediately", () => {
  assert.equal(shouldRetry(400, "Unable to process input image. Please retry or report."), "stop");
  assert.equal(shouldRetry(400, "Request contains an invalid argument."), "stop");
  assert.equal(shouldRetry(400, ""), "stop");
});

test("401, 403 and 5xx other than 503 stop", () => {
  assert.equal(shouldRetry(401, "API key not valid"), "stop");
  assert.equal(shouldRetry(403, "Permission denied"), "stop");
  assert.equal(shouldRetry(500, "Internal error"), "stop");
  assert.equal(shouldRetry(502, "Bad gateway"), "stop");
  assert.equal(shouldRetry(504, "Deadline exceeded"), "stop");
});

test("isThinkingConfigError matches only thinking-related messages", () => {
  assert.equal(isThinkingConfigError("thinkingConfig is not supported"), true);
  assert.equal(isThinkingConfigError("Invalid image"), false);
});

test("scanErrorCode maps Gemini failures to friendly categories", () => {
  assert.equal(scanErrorCode(429, "quota"), "busy");
  assert.equal(scanErrorCode(503, "overloaded"), "busy");
  assert.equal(scanErrorCode(400, "Unable to process input image."), "unreadable");
  assert.equal(scanErrorCode(400, "thinking budget not supported"), "other");
  assert.equal(scanErrorCode(401, "API key not valid"), "other");
  assert.equal(scanErrorCode(400, "API key not valid. Please pass a valid API key."), "other");
  assert.equal(scanErrorCode(404, "not found"), "other");
  assert.equal(scanErrorCode(500, "internal"), "other");
  assert.equal(scanErrorCode(0, ""), "other");
});
