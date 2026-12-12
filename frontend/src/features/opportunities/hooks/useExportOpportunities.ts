
import { useState } from "react";

import { opportunityService } from "../services/opportunityService";

const useExportOpportunities = () => {
  const [isExporting, setIsExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  const exportOpportunities = async () => {
    setIsExporting(true);
    setExportError(null);

    try {
      const blob = await opportunityService.exportOpportunities();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = "opportunities.csv";
      document.body.appendChild(link);
      link.click();
      link.remove();

      URL.revokeObjectURL(url);
    } catch {
      setExportError("Unable to export opportunities. Please try again.");
    } finally {
      setIsExporting(false);
    }
  };

  return {
    exportOpportunities,
    isExporting,
    exportError,
  };
};

export default useExportOpportunities;
