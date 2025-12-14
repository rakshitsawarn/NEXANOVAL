import * as ImageManipulator from "expo-image-manipulator";

export interface CropRegion {
  originX: number;
  originY: number;
  width: number;
  height: number;
}

export async function cropImage(
  uri: string,
  cropRegion: CropRegion
): Promise<string> {
  try {
    const result = await ImageManipulator.manipulateAsync(
      uri,
      [
        {
          crop: {
            originX: cropRegion.originX,
            originY: cropRegion.originY,
            width: cropRegion.width,
            height: cropRegion.height,
          },
        },
      ],
      { compress: 0.9, format: ImageManipulator.SaveFormat.JPEG }
    );

    return result.uri;
  } catch (error) {
    console.error("Error cropping image:", error);
    throw error;
  }
}