import { DashboardDto } from "@/shared/interfaces/dtos";
import { BaseApiService } from "./baseService";

class DashboardApiService extends BaseApiService<DashboardDto> {
  constructor() {
    super("dashboard");
  }

  async fetchSummary(): Promise<DashboardDto> {
    const restClient = await this.getRestClient();
    return this.executeWithEvents(async () => {
      const response = await restClient.get<DashboardDto>(`${this.resourcePath}/summary`);
      return response;
    });
  }
}

const DashboardService = new DashboardApiService();
export { DashboardService };
