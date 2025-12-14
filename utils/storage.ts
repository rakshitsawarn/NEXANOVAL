import * as FileSystem from 'expo-file-system/legacy';

export async function saveImageLocally(imageUri:string, title:string):
    Promise<string> {
        const fileName = `${title || "scan"}_$ {Date.now()}.jpg`;
        const newPath = FileSystem.documentDirectory + fileName;
        await FileSystem.copyAsync({
            from: imageUri,
            to: newPath,
        });
        return newPath;
}