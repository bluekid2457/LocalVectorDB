import * as FileSystem from 'expo-file-system';

const BASE_DIR = `${FileSystem.documentDirectory}offline-assets`;

export const LOCAL_PATHS = {
  baseDir: BASE_DIR,
  dbDir: `${BASE_DIR}/db`,
  modelDir: `${BASE_DIR}/models`,
  databaseFileUri: `${BASE_DIR}/db/survival_data.sqlite`,
  modelFileUri: `${BASE_DIR}/models/all-MiniLM-L6-v2.onnx`,
};
