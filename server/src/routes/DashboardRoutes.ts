import { createSecureRouter, RouteRegistry } from "@/utils/routeUtils";
import { dashboardController as controller } from "../controllers";

const route = "dashboard";
const router = createSecureRouter(route);

/**
 * @route GET /${route}/
 * @returns {DashboardDto}
 */
router.get(`/${route}`, (req, res) => controller.getAll(req, res));

/**
 * @route GET /${route}/summary
 * @description The same as GET /${route}, but faster with many maps
 * @returns {DashboardDto}
 */
router.get(`/${route}/summary`, (req, res) => controller.getSummary(req, res));

RouteRegistry.registerRoutes(router, route);

export default router;
