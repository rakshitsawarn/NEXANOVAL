import {
  View,
  Text,
  Image,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Modal,
  PanResponder,
  Dimensions,
  Alert,
  ScrollView,
  StatusBar,
} from "react-native";
import { useEffect, useRef, useState } from "react";
import { CameraView, useCameraPermissions } from "expo-camera";
import { processImage } from "../../services/cameraService";
import { saveImageLocally } from "../../utils/storage";
import * as ImageManipulator from "expo-image-manipulator";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");
const CROP_CONTAINER_WIDTH = SCREEN_WIDTH * 0.9;
const CROP_CONTAINER_HEIGHT = 400;

type CropArea = {
  x: number;
  y: number;
  width: number;
  height: number;
};

type DragState = {
  type: "move" | "resize" | "corner" | "edge" | null;
  corner?: "tl" | "tr" | "bl" | "br";
  edge?: "t" | "b" | "l" | "r";
  startX: number;
  startY: number;
  startBox: CropArea;
};

export default function HomeScreen() {
  const cameraRef = useRef<any>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [showCamera, setShowCamera] = useState(false);
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [status, setStatus] = useState("");
  const [showCropModal, setShowCropModal] = useState(false);
  const [imageToCrop, setImageToCrop] = useState<string | null>(null);
  const [imageDimensions, setImageDimensions] = useState({ width: 0, height: 0 });

  const [cropArea, setCropArea] = useState<CropArea>({
    x: 50,
    y: 50,
    width: 200,
    height: 300,
  });

  const [dragState, setDragState] = useState<DragState>({
    type: null,
    startX: 0,
    startY: 0,
    startBox: { x: 0, y: 0, width: 0, height: 0 },
  });

  useEffect(() => {
    if (!permission?.granted) {
      requestPermission();
    }
  }, [permission]);

  const createPanResponder = (
    type: "move" | "corner" | "edge",
    corner?: "tl" | "tr" | "bl" | "br",
    edge?: "t" | "b" | "l" | "r"
  ) => {
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (e) => {
        const { locationX, locationY } = e.nativeEvent;
        setDragState({
          type,
          corner,
          edge,
          startX: locationX,
          startY: locationY,
          startBox: { ...cropArea },
        });
      },
      onPanResponderMove: (e) => {
        const { locationX, locationY } = e.nativeEvent;
        handleDragMove(locationX, locationY);
      },
      onPanResponderRelease: () => {
        setDragState({
          type: null,
          startX: 0,
          startY: 0,
          startBox: { x: 0, y: 0, width: 0, height: 0 },
        });
      },
    });
  };

  const handleDragMove = (currentX: number, currentY: number) => {
    if (!dragState.type) return;

    const dx = currentX - dragState.startX;
    const dy = currentY - dragState.startY;
    const minSize = 50;
    const maxWidth = CROP_CONTAINER_WIDTH;
    const maxHeight = CROP_CONTAINER_HEIGHT;

    let newArea = { ...dragState.startBox };

    if (dragState.type === "move") {
      // Move the entire box
      newArea.x = Math.max(
        0,
        Math.min(dragState.startBox.x + dx, maxWidth - dragState.startBox.width)
      );
      newArea.y = Math.max(
        0,
        Math.min(dragState.startBox.y + dy, maxHeight - dragState.startBox.height)
      );
    } else if (dragState.type === "corner") {
      // Resize from a corner
      switch (dragState.corner) {
        case "tl": // Top Left
          newArea.x = Math.max(
            0,
            Math.min(
              dragState.startBox.x + dx,
              dragState.startBox.x + dragState.startBox.width - minSize
            )
          );
          newArea.y = Math.max(
            0,
            Math.min(
              dragState.startBox.y + dy,
              dragState.startBox.y + dragState.startBox.height - minSize
            )
          );
          newArea.width = dragState.startBox.width - (newArea.x - dragState.startBox.x);
          newArea.height = dragState.startBox.height - (newArea.y - dragState.startBox.y);
          break;

        case "tr": // Top Right
          newArea.y = Math.max(
            0,
            Math.min(
              dragState.startBox.y + dy,
              dragState.startBox.y + dragState.startBox.height - minSize
            )
          );
          newArea.width = Math.max(
            minSize,
            Math.min(dragState.startBox.width + dx, maxWidth - dragState.startBox.x)
          );
          newArea.height = dragState.startBox.height - (newArea.y - dragState.startBox.y);
          break;

        case "bl": // Bottom Left
          newArea.x = Math.max(
            0,
            Math.min(
              dragState.startBox.x + dx,
              dragState.startBox.x + dragState.startBox.width - minSize
            )
          );
          newArea.width = dragState.startBox.width - (newArea.x - dragState.startBox.x);
          newArea.height = Math.max(
            minSize,
            Math.min(dragState.startBox.height + dy, maxHeight - dragState.startBox.y)
          );
          break;

        case "br": // Bottom Right
          newArea.width = Math.max(
            minSize,
            Math.min(dragState.startBox.width + dx, maxWidth - dragState.startBox.x)
          );
          newArea.height = Math.max(
            minSize,
            Math.min(dragState.startBox.height + dy, maxHeight - dragState.startBox.y)
          );
          break;
      }
    } else if (dragState.type === "edge") {
      // Resize from an edge
      switch (dragState.edge) {
        case "t": // Top edge
          newArea.y = Math.max(
            0,
            Math.min(
              dragState.startBox.y + dy,
              dragState.startBox.y + dragState.startBox.height - minSize
            )
          );
          newArea.height = dragState.startBox.height - (newArea.y - dragState.startBox.y);
          break;

        case "b": // Bottom edge
          newArea.height = Math.max(
            minSize,
            Math.min(dragState.startBox.height + dy, maxHeight - dragState.startBox.y)
          );
          break;

        case "l": // Left edge
          newArea.x = Math.max(
            0,
            Math.min(
              dragState.startBox.x + dx,
              dragState.startBox.x + dragState.startBox.width - minSize
            )
          );
          newArea.width = dragState.startBox.width - (newArea.x - dragState.startBox.x);
          break;

        case "r": // Right edge
          newArea.width = Math.max(
            minSize,
            Math.min(dragState.startBox.width + dx, maxWidth - dragState.startBox.x)
          );
          break;
      }
    }

    // Final bounds check
    newArea.x = Math.max(0, Math.min(newArea.x, maxWidth - newArea.width));
    newArea.y = Math.max(0, Math.min(newArea.y, maxHeight - newArea.height));

    setCropArea(newArea);
  };

  // Create PanResponders
  const movePanResponder = createPanResponder("move");
  const cornerTLPanResponder = createPanResponder("corner", "tl");
  const cornerTRPanResponder = createPanResponder("corner", "tr");
  const cornerBLPanResponder = createPanResponder("corner", "bl");
  const cornerBRPanResponder = createPanResponder("corner", "br");
  const edgeTPanResponder = createPanResponder("edge", undefined, "t");
  const edgeBPanResponder = createPanResponder("edge", undefined, "b");
  const edgeLPanResponder = createPanResponder("edge", undefined, "l");
  const edgeRPanResponder = createPanResponder("edge", undefined, "r");

  const captureDocument = async () => {
    if (!cameraRef.current) return;

    try {
      setStatus("Capturing document...");
      const photo = await cameraRef.current.takePictureAsync();
      
      setStatus("Processing image...");
      const processed = await processImage(photo.uri);
      
      setImageUri(processed);
      setImageToCrop(processed);
      setShowCamera(false);
      setStatus("Ready to crop");

      // Get image dimensions
      Image.getSize(
        processed,
        (width, height) => {
          setImageDimensions({ width, height });
          
          // Initialize crop area based on image aspect ratio
          const imageAspect = width / height;
          const containerAspect = CROP_CONTAINER_WIDTH / CROP_CONTAINER_HEIGHT;
          
          let initialWidth = CROP_CONTAINER_WIDTH * 0.6;
          let initialHeight = CROP_CONTAINER_HEIGHT * 0.6;
          
          setCropArea({
            x: (CROP_CONTAINER_WIDTH - initialWidth) / 2,
            y: (CROP_CONTAINER_HEIGHT - initialHeight) / 2,
            width: initialWidth,
            height: initialHeight,
          });
        },
        (error) => {
          console.error("Error getting image size:", error);
        }
      );
    } catch (error) {
      console.error("Capture error:", error);
      setStatus("Failed to capture image");
    }
  };

  const handleCrop = async () => {
    if (!imageToCrop || !imageDimensions.width || !imageDimensions.height) {
      Alert.alert("Error", "Cannot crop image - missing data");
      return;
    }

    try {
      setStatus("Cropping image...");

      // Calculate scaling factors
      const imageAspect = imageDimensions.width / imageDimensions.height;
      const containerAspect = CROP_CONTAINER_WIDTH / CROP_CONTAINER_HEIGHT;

      let displayedWidth = CROP_CONTAINER_WIDTH;
      let displayedHeight = CROP_CONTAINER_HEIGHT;
      let offsetX = 0;
      let offsetY = 0;

      if (imageAspect > containerAspect) {
        // Image is wider than container
        displayedHeight = CROP_CONTAINER_WIDTH / imageAspect;
        offsetY = (CROP_CONTAINER_HEIGHT - displayedHeight) / 2;
      } else {
        // Image is taller than container
        displayedWidth = CROP_CONTAINER_HEIGHT * imageAspect;
        offsetX = (CROP_CONTAINER_WIDTH - displayedWidth) / 2;
      }

      // Adjust crop coordinates
      const adjustedX = Math.max(0, cropArea.x - offsetX);
      const adjustedY = Math.max(0, cropArea.y - offsetY);
      const adjustedWidth = Math.min(cropArea.width, displayedWidth);
      const adjustedHeight = Math.min(cropArea.height, displayedHeight);

      // Convert to actual image coordinates
      const scaleX = imageDimensions.width / displayedWidth;
      const scaleY = imageDimensions.height / displayedHeight;

      const originX = adjustedX * scaleX;
      const originY = adjustedY * scaleY;
      const cropWidth = adjustedWidth * scaleX;
      const cropHeight = adjustedHeight * scaleY;

      // Ensure coordinates are valid
      const safeOriginX = Math.max(0, Math.min(originX, imageDimensions.width - 10));
      const safeOriginY = Math.max(0, Math.min(originY, imageDimensions.height - 10));
      const safeCropWidth = Math.max(
        10,
        Math.min(cropWidth, imageDimensions.width - safeOriginX)
      );
      const safeCropHeight = Math.max(
        10,
        Math.min(cropHeight, imageDimensions.height - safeOriginY)
      );

      const croppedImage = await ImageManipulator.manipulateAsync(
        imageToCrop,
        [
          {
            crop: {
              originX: safeOriginX,
              originY: safeOriginY,
              width: safeCropWidth,
              height: safeCropHeight,
            },
          },
          { resize: { width: 800 } },
        ],
        { compress: 0.9, format: ImageManipulator.SaveFormat.JPEG }
      );

      setImageUri(croppedImage.uri);
      setShowCropModal(false);
      setStatus("✓ Image cropped successfully");
      
      setTimeout(() => setStatus(""), 2000);
    } catch (error) {
      console.error("Cropping error:", error);
      setStatus("Error cropping image");
      Alert.alert("Error", "Failed to crop image");
    }
  };

  const saveDocument = async () => {
    if (!imageUri) {
      Alert.alert("Error", "No image to save");
      return;
    }
    
    if (!title.trim()) {
      Alert.alert("Error", "Please enter a document title");
      return;
    }

    try {
      setStatus("Saving document...");
      await saveImageLocally(imageUri, title);
      setStatus("✓ Saved successfully");
      
      setTimeout(() => {
        setStatus("");
        // Reset form
        setImageUri(null);
        setTitle("");
      }, 2000);
    } catch (error) {
      console.error("Save error:", error);
      setStatus("Failed to save");
      Alert.alert("Error", "Failed to save document");
    }
  };

  const resetCropArea = () => {
    setCropArea({
      x: (CROP_CONTAINER_WIDTH - 200) / 2,
      y: (CROP_CONTAINER_HEIGHT - 300) / 2,
      width: 200,
      height: 300,
    });
  };

  // Camera View
  if (showCamera) {
    return (
      <View style={styles.cameraContainer}>
        <StatusBar barStyle="light-content" />
        
        <View style={styles.cameraHeader}>
          <TouchableOpacity
            style={styles.closeButton}
            onPress={() => setShowCamera(false)}
          >
            <Text style={styles.closeButtonText}>✕</Text>
          </TouchableOpacity>
          <Text style={styles.cameraTitle}>Position Document</Text>
          <View style={{ width: 40 }} />
        </View>

        <CameraView ref={cameraRef} style={styles.camera}>
          <View style={styles.cameraOverlay}>
            <View style={styles.scanFrame} />
            <Text style={styles.scanHint}>Align document within frame</Text>
          </View>
        </CameraView>

        <View style={styles.captureSection}>
          <TouchableOpacity style={styles.captureButton} onPress={captureDocument}>
            <View style={styles.captureButtonInner} />
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // Main Screen
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.header}>
        <Text style={styles.headerTitle}>Document Scanner</Text>
        <Text style={styles.headerSubtitle}>Scan, crop, and save documents</Text>
      </View>

      {!imageUri ? (
        // Empty State
        <View style={styles.emptyState}>
          <View style={styles.emptyIconContainer}>
            <Text style={styles.emptyIcon}>📄</Text>
          </View>
          <Text style={styles.emptyTitle}>No Document Yet</Text>
          <Text style={styles.emptySubtitle}>Capture a document to get started</Text>

          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => setShowCamera(true)}
          >
            <Text style={styles.primaryButtonText}>📷 Scan Document</Text>
          </TouchableOpacity>
        </View>
      ) : (
        // Document View
        <View style={styles.documentSection}>
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Document Title</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter document name..."
              placeholderTextColor="#94a3b8"
              value={title}
              onChangeText={setTitle}
            />
          </View>

          <View style={styles.previewCard}>
            <Image
              source={{ uri: imageUri }}
              style={styles.previewImage}
              resizeMode="contain"
            />
            <View style={styles.previewOverlay}>
              <TouchableOpacity
                style={styles.overlayButton}
                onPress={() => setShowCropModal(true)}
              >
                <Text style={styles.overlayButtonText}>✂️ Crop</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.overlayButton}
                onPress={() => setShowCamera(true)}
              >
                <Text style={styles.overlayButtonText}>🔄 Retake</Text>
              </TouchableOpacity>
            </View>
          </View>

          {status !== "" && (
            <View style={styles.statusBanner}>
              <Text style={styles.statusText}>{status}</Text>
            </View>
          )}

          <TouchableOpacity
            style={[styles.primaryButton, styles.saveButton]}
            onPress={saveDocument}
          >
            <Text style={styles.primaryButtonText}>💾 Save Document</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Crop Modal */}
      <Modal
        visible={showCropModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowCropModal(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.cropModal}>
            <View style={styles.cropHeader}>
              <Text style={styles.cropTitle}>Adjust Crop Area</Text>
              <Text style={styles.cropSubtitle}>Drag to move • Resize with corners</Text>
            </View>

            <View style={styles.cropPreview}>
              {imageToCrop && (
                <Image
                  source={{ uri: imageToCrop }}
                  style={styles.cropImage}
                  resizeMode="contain"
                />
              )}

              {/* Crop Area Box */}
              <View
                style={[
                  styles.cropBox,
                  {
                    left: cropArea.x,
                    top: cropArea.y,
                    width: cropArea.width,
                    height: cropArea.height,
                  },
                ]}
              >
                {/* Center area for moving */}
                <View {...movePanResponder.panHandlers} style={styles.moveArea} />

                {/* Edge handles */}
                <View
                  {...edgeTPanResponder.panHandlers}
                  style={[styles.edgeHandle, styles.topEdgeHandle]}
                />
                <View
                  {...edgeBPanResponder.panHandlers}
                  style={[styles.edgeHandle, styles.bottomEdgeHandle]}
                />
                <View
                  {...edgeLPanResponder.panHandlers}
                  style={[styles.edgeHandle, styles.leftEdgeHandle]}
                />
                <View
                  {...edgeRPanResponder.panHandlers}
                  style={[styles.edgeHandle, styles.rightEdgeHandle]}
                />

                {/* Corner handles */}
                <View
                  {...cornerTLPanResponder.panHandlers}
                  style={[styles.cornerHandle, styles.topLeftHandle]}
                />
                <View
                  {...cornerTRPanResponder.panHandlers}
                  style={[styles.cornerHandle, styles.topRightHandle]}
                />
                <View
                  {...cornerBLPanResponder.panHandlers}
                  style={[styles.cornerHandle, styles.bottomLeftHandle]}
                />
                <View
                  {...cornerBRPanResponder.panHandlers}
                  style={[styles.cornerHandle, styles.bottomRightHandle]}
                />
              </View>
            </View>

            <View style={styles.cropInfo}>
              <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>Position</Text>
                <Text style={styles.infoValue}>
                  {Math.round(cropArea.x)}, {Math.round(cropArea.y)}
                </Text>
              </View>
              <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>Size</Text>
                <Text style={styles.infoValue}>
                  {Math.round(cropArea.width)} × {Math.round(cropArea.height)}
                </Text>
              </View>
            </View>

            <View style={styles.cropActions}>
              <TouchableOpacity
                style={[styles.cropButton, styles.resetButton]}
                onPress={resetCropArea}
              >
                <Text style={styles.buttonText}>Reset</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.cropButton, styles.cancelButton]}
                onPress={() => setShowCropModal(false)}
              >
                <Text style={styles.buttonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.cropButton, styles.applyButton]}
                onPress={handleCrop}
              >
                <Text style={styles.buttonText}>Apply</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  scrollContent: {
    flexGrow: 1,
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: 24,
    paddingBottom: 32,
    backgroundColor: "#0ea5e9",
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: "800",
    color: "white",
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 16,
    color: "rgba(255,255,255,0.9)",
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 32,
    paddingVertical: 60,
  },
  emptyIconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "#e0f2fe",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
  },
  emptyIcon: {
    fontSize: 56,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: "#1e293b",
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 16,
    color: "#64748b",
    textAlign: "center",
    marginBottom: 32,
  },
  primaryButton: {
    backgroundColor: "#0ea5e9",
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    shadowColor: "#0ea5e9",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  primaryButtonText: {
    color: "white",
    fontSize: 18,
    fontWeight: "700",
    textAlign: "center",
  },
  documentSection: {
    padding: 24,
  },
  inputContainer: {
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: "#475569",
    marginBottom: 8,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  input: {
    backgroundColor: "white",
    borderWidth: 2,
    borderColor: "#e2e8f0",
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    fontSize: 16,
    color: "#1e293b",
  },
  previewCard: {
    backgroundColor: "white",
    borderRadius: 16,
    overflow: "hidden",
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  previewImage: {
    width: "100%",
    height: 400,
    backgroundColor: "#f1f5f9",
  },
  previewOverlay: {
    flexDirection: "row",
    padding: 16,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: "#e2e8f0",
  },
  overlayButton: {
    flex: 1,
    paddingVertical: 12,
    backgroundColor: "#f1f5f9",
    borderRadius: 10,
    alignItems: "center",
  },
  overlayButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#334155",
  },
  statusBanner: {
    backgroundColor: "#dcfce7",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: "#22c55e",
  },
  statusText: {
    color: "#166534",
    fontSize: 14,
    fontWeight: "600",
    textAlign: "center",
  },
  saveButton: {
    width: "100%",
  },
  // Camera Styles
  cameraContainer: {
    flex: 1,
    backgroundColor: "#000",
  },
  cameraHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  closeButtonText: {
    color: "white",
    fontSize: 24,
    fontWeight: "300",
  },
  cameraTitle: {
    color: "white",
    fontSize: 18,
    fontWeight: "600",
  },
  camera: {
    flex: 1,
  },
  cameraOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  scanFrame: {
    width: SCREEN_WIDTH * 0.85,
    height: SCREEN_HEIGHT * 0.6,
    borderWidth: 3,
    borderColor: "#0ea5e9",
    borderRadius: 12,
    borderStyle: "dashed",
  },
  scanHint: {
    position: "absolute",
    bottom: -40,
    color: "#94a3b8",
    fontSize: 14,
  },
  captureSection: {
    paddingVertical: 40,
    alignItems: "center",
  },
  captureButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "white",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#fff",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  captureButtonInner: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#0ea5e9",
  },
  // Crop Modal Styles
  modalContainer: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.9)",
    justifyContent: "center",
    alignItems: "center",
  },
  cropModal: {
    backgroundColor: "#1e293b",
    borderRadius: 24,
    padding: 24,
    width: SCREEN_WIDTH * 0.95,
    maxHeight: "90%",
  },
  cropHeader: {
    marginBottom: 20,
  },
  cropTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: "white",
    marginBottom: 6,
  },
  cropSubtitle: {
    fontSize: 14,
    color: "#94a3b8",
  },
  cropPreview: {
    width: "100%",
    height: CROP_CONTAINER_HEIGHT,
    backgroundColor: "#0f172a",
    position: "relative",
    marginBottom: 20,
    borderRadius: 16,
    overflow: "hidden",
  },
  cropImage: {
    width: "100%",
    height: "100%",
  },
  cropBox: {
    position: "absolute",
    borderWidth: 3,
    borderColor: "#0ea5e9",
    shadowColor: "#0ea5e9",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 8,
  },
  moveArea: {
    position: "absolute",
    top: 20,
    left: 20,
    right: 20,
    bottom: 20,
    backgroundColor: "transparent",
  },
  // Corner Handles
  cornerHandle: {
    position: "absolute",
    width: 28,
    height: 28,
    backgroundColor: "#0ea5e9",
    borderWidth: 3,
    borderColor: "white",
    borderRadius: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 4,
    elevation: 5,
  },
  topLeftHandle: {
    top: -14,
    left: -14,
  },
  topRightHandle: {
    top: -14,
    right: -14,
  },
  bottomLeftHandle: {
    bottom: -14,
    left: -14,
  },
  bottomRightHandle: {
    bottom: -14,
    right: -14,
  },
  // Edge Handles
  edgeHandle: {
    position: "absolute",
    backgroundColor: "rgba(14, 165, 233, 0.5)",
  },
  topEdgeHandle: {
    top: -6,
    left: 30,
    right: 30,
    height: 12,
    borderRadius: 6,
  },
  bottomEdgeHandle: {
    bottom: -6,
    left: 30,
    right: 30,
    height: 12,
    borderRadius: 6,
  },
  leftEdgeHandle: {
    left: -6,
    top: 30,
    bottom: 30,
    width: 12,
    borderRadius: 6,
  },
  rightEdgeHandle: {
    right: -6,
    top: 30,
    bottom: 30,
    width: 12,
    borderRadius: 6,
  },
  cropInfo: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 20,
    backgroundColor: "#0f172a",
    borderRadius: 12,
    padding: 16,
  },
  infoItem: {
    alignItems: "center",
  },
  infoLabel: {
    fontSize: 12,
    color: "#64748b",
    marginBottom: 4,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  infoValue: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0ea5e9",
  },
  cropActions: {
    flexDirection: "row",
    gap: 12,
  },
  cropButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  resetButton: {
    backgroundColor: "#475569",
  },
  cancelButton: {
    backgroundColor: "#dc2626",
  },
  applyButton: {
    backgroundColor: "#0ea5e9",
    shadowColor: "#0ea5e9",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonText: {
    color: "white",
    fontWeight: "700",
    fontSize: 16,
  },
});