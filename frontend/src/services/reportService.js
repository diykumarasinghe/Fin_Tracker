// src/services/reportService.js
import api from "./api";
import { USE_BACKEND_API } from "../config/apiConfig";

/**
 * Fetch report summaries.
 */
export const getReports = async () => {
  if (USE_BACKEND_API) {
    const response = await api.get("/reports");
    return response.data; // Expect: { success: true, reports }
  } else {
    // Under local storage mode, report generation is handled by the client UI view.
    // We return a simple success indicator.
    return { success: true };
  }
};
