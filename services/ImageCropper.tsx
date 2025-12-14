// components/ImageCropper.tsx
import React, { useState } from "react";
import {
  View,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Text,
  Alert,
} from "react-native";
import ImageEditor from "@react-native-community/image-editor";

interface ImageCropperProps {
  visible: boolean;
  imageUri: string;
  onCropComplete: (croppedUri: string) => void;
  onCancel: () => void;
}

export default function ImageCropper({
  visible,
  imageUri,
  onCropComplete,
  onCancel,
}: ImageCropperProps) {
  const [cropArea, setCropArea] = useState({
    x: 0,
    y: 0,
    width: 200,
    height: 200,
  });

  const handleCrop = async () => {
    try {
      const croppedImageUri = await ImageEditor.cropImage(imageUri, {
        offset: { x: cropArea.x, y: cropArea.y },
        size: { width: cropArea.width, height: cropArea.height },
        displaySize: { width: 800, height: 800 },
        resizeMode: "contain",
      });

      onCropComplete(croppedImageUri);
    } catch (error) {
      Alert.alert("Error", "Failed to crop image");
      console.error(error);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={true}>
      <View style={styles.modalContainer}>
        <View style={styles.cropperContainer}>
          <Text style={styles.title}>Crop Document</Text>
          
          <View style={styles.previewContainer}>
            {/* This would be replaced with an actual image cropping library */}
            {/* For demo purposes, we'll show a simple crop UI */}
            <View style={styles.imagePlaceholder}>
              <Text>Image Preview</Text>
              <View style={[styles.cropBox, cropArea]} />
            </View>
          </View>

          <View style={styles.controls}>
            <TouchableOpacity
              style={[styles.button, styles.cancelButton]}
              onPress={onCancel}
            >
              <Text style={styles.buttonText}>Cancel</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.button, styles.cropButton]}
              onPress={handleCrop}
            >
              <Text style={styles.buttonText}>Crop</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.7)",
    justifyContent: "center",
    alignItems: "center",
  },
  cropperContainer: {
    backgroundColor: "white",
    borderRadius: 10,
    padding: 20,
    width: "90%",
    maxHeight: "80%",
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },
  previewContainer: {
    width: "100%",
    height: 400,
    backgroundColor: "#f0f0f0",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  imagePlaceholder: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  cropBox: {
    position: "absolute",
    borderWidth: 2,
    borderColor: "red",
    backgroundColor: "rgba(255,0,0,0.2)",
  },
  controls: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  button: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 5,
    minWidth: 100,
    alignItems: "center",
  },
  cancelButton: {
    backgroundColor: "#ff4444",
  },
  cropButton: {
    backgroundColor: "#4CAF50",
  },
  buttonText: {
    color: "white",
    fontWeight: "bold",
  },
});