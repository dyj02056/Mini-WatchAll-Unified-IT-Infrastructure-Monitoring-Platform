import { describe, it, expect } from "vitest";
import { isValidState } from "./sim/validate";
import { initialState } from "./sim/initial";

describe("isValidState", () => {
  it("정상 상태 통과", () => expect(isValidState(initialState())).toBe(true));
  it("null/문자열/배열 누락 거부", () => {
    expect(isValidState(null)).toBe(false);
    expect(isValidState("x")).toBe(false);
    expect(isValidState({})).toBe(false);
  });
  it("긴 문자열·비정상 숫자 거부", () => {
    const a = initialState(); a.log.push({ ts: 1, kind: "alert", msg: "x".repeat(400) });
    expect(isValidState(a)).toBe(false);
    const b = initialState(); b.servers[0].disk = NaN;
    expect(isValidState(b)).toBe(false);
  });
});
