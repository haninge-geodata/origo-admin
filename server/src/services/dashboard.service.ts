import { DashboardDto } from "@/shared/interfaces/dtos";
import { layerModel } from "@/models/layer.model";
import { LinkResourceModel } from "@/models";
import { MapInstanceService } from "./mapInstance.service";

class DashboardService {
  private mapInstanceService: MapInstanceService;

  constructor() {
    this.mapInstanceService = new MapInstanceService();
  }

  private buildSwaggerUrl(): string | undefined {
    const BASE_PATH = process.env.BASE_PATH;
    const SWAGGER_URL_SUFFIX = process.env.SWAGGER_URL_SUFFIX || "api-docs";
    const NODE_ENV = process.env.NODE_ENV || "development";
    const HOST = process.env.HOST || "localhost";
    const PORT = process.env.PORT || 3000;
    const PROTOCOL = process.env.PROTOCOL || (NODE_ENV === "development" ? "http" : "https");

    let swaggerPath = BASE_PATH ? `/${BASE_PATH}/${SWAGGER_URL_SUFFIX}`.replace(/\/+/g, "/") : `/${SWAGGER_URL_SUFFIX}`;

    if (NODE_ENV === "production") {
      return `${PROTOCOL}://${HOST}${swaggerPath}`;
    } else {
      return `${PROTOCOL}://${HOST}:${PORT}${swaggerPath}`;
    }
  }

  async findAll(id: string): Promise<DashboardDto> {
    // The layers and sources are only counted, there is no need to read them.
    const [maps, nrOfLayers, nrOfSources] = await Promise.all([
      this.mapInstanceService.findAll(),
      layerModel.countDocuments(),
      LinkResourceModel.countDocuments(),
    ]);
    let publishedMaps = maps.filter((map) => map.isPublished);
    let unPublished = maps.filter((map) => !map.isPublished);

    const dashboard: DashboardDto = {
      publishedMaps: publishedMaps.length,
      unPublishedMaps: unPublished.length,
      layers: nrOfLayers,
      sources: nrOfSources,
      mapInstances: maps,
      swaggerUri: this.buildSwaggerUrl(),
    };

    return dashboard;
  }
}

export { DashboardService };
