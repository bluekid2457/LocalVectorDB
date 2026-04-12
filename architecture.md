# Offline-First Survival App: System Architecture

## 1. Core Technology Stack
* **Framework:** React Native with Expo (Development Builds / EAS).
* **Local Database:** `op-sqlite` (Provides C++ JSI bindings for maximum performance).
* **Vector Extension:** `sqlite-vec` (C-extension loaded via op-sqlite to enable vector search directly on device storage).
* **Local ML Runtime:** `onnxruntime-react-native` (Executes the ML model on the phone's CPU offline).
* **Embedding Model:** `all-MiniLM-L6-v2` (A quantized, ~22MB ONNX model used to convert text to vectors).
* **State Management:** Zustand (Manages download states and offline UI).
* **List Rendering:** `@shopify/flash-list` (Ensures 60fps scrolling for large text results).

## 2. Three-Phase Data Flow

### Phase 1: The Build Pipeline (Server/Laptop)
1. Parse raw survival data (Markdown/JSON) from source files.
2. Run the text blocks through an embedding script (Python/Node).
3. Generate a pre-populated `.sqlite` database containing the text and a virtual `sqlite-vec` table with the vectors.
4. Upload `survival_data.sqlite` and `model.onnx` to a static hosting endpoint (e.g., AWS S3).

### Phase 2: The Initial Sync (Online)
1. User installs the app and opens it while connected to Wi-Fi.
2. The app uses `expo-file-system` to download the `.sqlite` and `.onnx` files directly to the device's secure document directory.
3. Zustand updates the app state to mark it as "Ready for Offline Mode."

### Phase 3: The Emergency Query (100% Offline)
1. User enters a query (e.g., "How to treat a snake bite").
2. **Embedding:** `onnxruntime-react-native` tokenizes the text, processes it through the local ONNX model, and returns a Float32Array (the vector).
3. **Querying:** `op-sqlite` executes a SQL statement using the `vec_distance_cosine` function to compare the query vector against the stored database.
4. **Rendering:** The database instantly returns the closest text matches, which are rendered via FlashList.

## 3. Project Directory Structure
```text
/assets
  /models -> Fallback .onnx models
  /db -> Fallback .sqlite database
/src
  /components
    SearchBar.tsx
    ResultCard.tsx
  /db
    database.ts -> Initializes op-sqlite & loads sqlite-vec
    queries.ts -> SQL statements for vector search
  /ml
    embedding.ts -> Initializes ONNX session and handles tokenization
  /store
    useAppStore.ts -> Zustand store for sync status
  /screens
    SearchScreen.tsx -> Main offline UI
    SyncScreen.tsx -> Wi-Fi sync and download UI
app.json
package.json# Offline-First Survival App: System Architecture

## 1. Core Technology Stack
* **Framework:** React Native with Expo (Development Builds / EAS).
* **Local Database:** `op-sqlite` (Provides C++ JSI bindings for maximum performance).
* **Vector Extension:** `sqlite-vec` (C-extension loaded via op-sqlite to enable vector search directly on device storage).
* **Local ML Runtime:** `onnxruntime-react-native` (Executes the ML model on the phone's CPU offline).
* **Embedding Model:** `all-MiniLM-L6-v2` (A quantized, ~22MB ONNX model used to convert text to vectors).
* **State Management:** Zustand (Manages download states and offline UI).
* **List Rendering:** `@shopify/flash-list` (Ensures 60fps scrolling for large text results).

## 2. Three-Phase Data Flow

### Phase 1: The Build Pipeline (Server/Laptop)
1. Parse raw survival data (Markdown/JSON) from source files.
2. Run the text blocks through an embedding script (Python/Node).
3. Generate a pre-populated `.sqlite` database containing the text and a virtual `sqlite-vec` table with the vectors.
4. Upload `survival_data.sqlite` and `model.onnx` to a static hosting endpoint (e.g., AWS S3).

### Phase 2: The Initial Sync (Online)
1. User installs the app and opens it while connected to Wi-Fi.
2. The app uses `expo-file-system` to download the `.sqlite` and `.onnx` files directly to the device's secure document directory.
3. Zustand updates the app state to mark it as "Ready for Offline Mode."

### Phase 3: The Emergency Query (100% Offline)
1. User enters a query (e.g., "How to treat a snake bite").
2. **Embedding:** `onnxruntime-react-native` tokenizes the text, processes it through the local ONNX model, and returns a Float32Array (the vector).
3. **Querying:** `op-sqlite` executes a SQL statement using the `vec_distance_cosine` function to compare the query vector against the stored database.
4. **Rendering:** The database instantly returns the closest text matches, which are rendered via FlashList.

## 3. Project Directory Structure
```text
/assets
  /models -> Fallback .onnx models
  /db -> Fallback .sqlite database
/src
  /components
    SearchBar.tsx
    ResultCard.tsx
  /db
    database.ts -> Initializes op-sqlite & loads sqlite-vec
    queries.ts -> SQL statements for vector search
  /ml
    embedding.ts -> Initializes ONNX session and handles tokenization
  /store
    useAppStore.ts -> Zustand store for sync status
  /screens
    SearchScreen.tsx -> Main offline UI
    SyncScreen.tsx -> Wi-Fi sync and download UI
app.json
package.json