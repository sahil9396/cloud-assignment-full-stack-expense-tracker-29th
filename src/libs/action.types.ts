import { ObjectVersion } from "@aws-sdk/client-s3";
export type SignedURLResponse =
  | { failure?: undefined; success: { url: string } }
  | { failure: string; success?: undefined };
export type ListResumesResponse = ObjectVersion[];
