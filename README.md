Here is your **clean, professional, ready-to-use `README.md`**, rewritten so **any developer can understand it clearly just by reading it**.
You can **copy-paste this directly** into `README.md`.


# 📄 Expo Document Scanner (Camera + Manual Crop)

A **document scanning mobile application** built using **Expo (React Native)**.
This app allows users to **scan documents using the device camera**, manually **crop them using a draggable and resizable crop box**, preview the result, and save the scanned image — all while staying **fully compatible with Expo Managed Workflow**.

> ⚠️ **Important Note**
> Expo does **not** provide native OpenCV-based automatic edge detection.
> This project demonstrates the **correct and practical Expo-compatible approach** used in real-world production apps.


## ✨ Features

* 📷 Capture documents using the device camera (`expo-camera`)
* ✂️ Manual cropping with a draggable & resizable crop box
* 🖼 Image processing using `expo-image-manipulator`
* 👆 Smooth touch-based interactions using `PanResponder`
* 📱 Works on **Android & iOS**
* 🚫 No native code required
* 🚀 No Expo eject needed
* 💼 Interview-safe and production-ready architecture


## 🧰 Tech Stack

* **React Native**
* **Expo (Managed Workflow)**
* **expo-camera**
* **expo-image-manipulator**
* **PanResponder** (custom crop UI)


## 📦 Dependencies

Install required Expo-compatible packages:

```bash
npx expo install expo-camera expo-image-manipulator
```

✔ These packages work **out of the box** in Expo Managed Workflow
✔ No native configuration required


## 🚀 Getting Started

### 1️⃣ Clone the Repository



### 2️⃣ Install Dependencies

```bash
npm install
```

### 3️⃣ Start the Expo App

```bash
npx expo start
```

Scan the QR code using:

* **Expo Go (Android)**
* **Expo Go (iOS)**


## 📸 How the App Works

### Step 1: Capture Document

* User opens the camera
* Takes a picture of the document

### Step 2: Crop Document

* A crop box appears on the image
* User can:

  * Drag inside the box to **move**
  * Drag corners to **resize**
* Crop is applied using image manipulation

### Step 3: Save Document

* Cropped image is saved locally
* (Can be extended to upload to backend or convert to PDF)


## 🗂 Project Structure

```
.
├── app/
│   └── HomeScreen.tsx      # Main document scanner screen
├── assets/                # Images, icons, etc.
├── package.json
├── app.json
└── README.md
```


## 🧪 Tested On

* ✅ Android (Expo Go)
* ⏳ iOS (Expo Go – supported)


## 🧠 Why Manual Cropping?

Expo Managed Workflow does **not support OpenCV** or native document scanning libraries.

| Feature             | Expo Managed    |
| ------------------- | --------------- |
| Auto edge detection | ❌ Not supported |
| OpenCV scanning     | ❌ Not supported |
| Camera access       | ✅ Supported     |
| Manual cropping     | ✅ Supported     |
| Image processing    | ✅ Supported     |

👉 Manual cropping is the **recommended and industry-accepted solution** for Expo apps.


## 💬 Interview-Ready Explanation

If asked:

> **Why didn’t you use expo-document-scanner?**

Answer:

> *There is no official Expo document scanner module. Expo Managed Workflow does not support OpenCV-based scanning. This project uses expo-camera and image manipulation to implement document scanning without ejecting.*

✔ This is the **correct technical explanation**.


## 🔮 Possible Enhancements

* 📄 Convert scanned images to PDF
* ☁️ Upload documents to backend or cloud storage
* 🤖 Auto-crop using ML or backend processing
* 🔐 Secure local storage for documents



## 📜 License

MIT License — free to use, modify, and distribute.

