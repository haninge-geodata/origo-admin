import { DashboardService } from "../services";
import { BaseController } from "./BaseController";
import { Request, Response } from "express";

class ExtendedDashboardController extends BaseController<DashboardService> {
  constructor(service: DashboardService) {
    super(service);
  }

  async getSummary(req: Request, res: Response): Promise<void> {
    const dashboard = await (this.service as any).findSummary();
    res.json(dashboard);
  }
}

const dashboardController = new ExtendedDashboardController(new DashboardService());
export { dashboardController };
