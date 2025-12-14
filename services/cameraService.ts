import * as ImageManipulator from "expo-image-manipulator";

export async function processImage(uri: string): Promise<string> {
  const result = await ImageManipulator.manipulateAsync(
    uri,
    [{ resize: { width: 1200 } }],
    {
      compress: 0.85,
      format: ImageManipulator.SaveFormat.JPEG,
    }
  );

  return result.uri;
}

export type CropResult = {
  uri: string;
  width: number;
  height: number;
};