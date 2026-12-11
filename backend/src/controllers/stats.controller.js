import * as statsService from "../services/stats.service.js";
import asyncHandler from "../utils/asyncHandler.js";

export const getStats = asyncHandler(async (req, res) => {
  res.json(await statsService.getStats());
});
