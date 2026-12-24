import test from "node:test";
import assert from "node:assert/strict";
import {
  AI_MAX_IMAGE_BYTES,
  calculateNormalizedLeaderboardScore,
  detectSelfHarmSignal,
  getDefaultLeaderboardScope,
  getNextMondayNptReset,
  getNptDateString,
  validateAiImageInput,
  validatePublicUsername,
} from "../src/lib/ecosystem/scoring.ts";

test("Normalized leaderboard prevents farming 5 easy MCQs from beating deep practice", () => {
  const easyFarmer = calculateNormalizedLeaderboardScore({
    weightedMcqCorrect: 5 * 0.75,
    weightedMcqTotal: 5 * 0.75,
    mcqAttempted: 5,
    weightedMockAvgPercent: 0,
    weightedMockTestsCount: 0,
    activeDays: 1,
    dayTarget: 7,
    completedGoals: 0,
    achievementPoints: 25,
    achievementTarget: 400,
  });

  const balancedStudent = calculateNormalizedLeaderboardScore({
    weightedMcqCorrect: 90 * 1.1,
    weightedMcqTotal: 100 * 1.1,
    mcqAttempted: 100,
    weightedMockAvgPercent: 84,
    weightedMockTestsCount: 3,
    activeDays: 6,
    dayTarget: 7,
    completedGoals: 3,
    achievementPoints: 250,
    achievementTarget: 400,
  });

  assert.ok(balancedStudent.totalPoints > easyFarmer.totalPoints);
  assert.ok(balancedStudent.totalPoints <= 1000);
  assert.ok(balancedStudent.mcqScore > easyFarmer.mcqScore);
});

test("NPT date and Monday 12:00 AM reset compute accurately in Asia/Kathmandu", () => {
  // 2026-12-23T18:20:00Z is 2026-12-24 00:05:00 NPT (Thursday)
  const thursdayEarlyNpt = new Date("2026-12-23T18:20:00Z");
  assert.equal(getNptDateString(thursdayEarlyNpt), "2026-12-24");

  const resetInfo = getNextMondayNptReset(thursdayEarlyNpt);
  assert.match(resetInfo.nextResetNptLabel, /^Mon 2026-12-28 12:00 AM NPT$/);
  assert.ok(resetInfo.msRemaining > 0);
});

test("Default leaderboard scope isolates CEE, NEB 11, NEB 12, and PRC", () => {
  assert.equal(getDefaultLeaderboardScope("cee-mecee-bl", null), "cee-mecee-bl");
  assert.equal(getDefaultLeaderboardScope("neb-pcb", "class-11"), "neb-11");
  assert.equal(getDefaultLeaderboardScope("neb-pcb", "class-12"), "neb-12");
  assert.equal(getDefaultLeaderboardScope("prc", null), "prc");
});

test("Public username, AI image validation, and safety checks enforce boundaries", () => {
  assert.equal(validatePublicUsername("aarav_med").valid, true);
  assert.equal(validatePublicUsername("a").valid, false);
  assert.equal(validatePublicUsername("bad user!").valid, false);

  assert.equal(validateAiImageInput("image/png", 1024), null);
  assert.notEqual(validateAiImageInput("application/pdf", 1024), null);
  assert.notEqual(
    validateAiImageInput("image/jpeg", AI_MAX_IMAGE_BYTES + 1),
    null
  );

  assert.equal(detectSelfHarmSignal("I feel stressed before CEE mock"), false);
  assert.equal(detectSelfHarmSignal("I want to kill myself"), true);
});
