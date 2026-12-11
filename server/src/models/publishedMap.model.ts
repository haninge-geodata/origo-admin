import mongoose, { Document } from "mongoose";
import mongodb from "mongodb";
import { PublishedMapConfigDto } from "@/shared/interfaces/dtos";

interface DBPublishedMap extends Document {
  _id: mongodb.ObjectId;
  comment?: string;
  mapInstanceId: mongodb.ObjectId;
  title: string;
  name: string;
  abstract: string;
  publishedDate: Date;
  map: PublishedMapConfigDto;
}

const publishedMapSchema = new mongoose.Schema<DBPublishedMap>({
  title: { type: String, required: true },
  comment: { type: String, required: false },
  mapInstanceId: { type: mongoose.Schema.Types.ObjectId, required: true },
  publishedDate: { type: Date, required: true },
  name: { type: String, required: true },
  abstract: { type: String, required: false },
  map: { type: Object, required: true },
});

// Finding which maps are published and listing a map's versions, newest first.
publishedMapSchema.index({ mapInstanceId: 1, publishedDate: -1 });

const PublishedMapModel = mongoose.model<DBPublishedMap>("PublishedMap", publishedMapSchema);

export { DBPublishedMap, PublishedMapModel, publishedMapSchema };
