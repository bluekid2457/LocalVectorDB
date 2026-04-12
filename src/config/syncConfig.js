import Constants from 'expo-constants';

const extraSync = Constants.expoConfig?.extra?.sync ?? {};

export const REMOTE_ASSETS = {
  database: {
    url: extraSync.databaseUrl || 'https://example.com/survival_data.sqlite',
    sha256: extraSync.databaseSha256 || 'REPLACE_WITH_DB_SHA256',
  },
  model: {
    url: extraSync.modelUrl || 'https://example.com/model.onnx',
    sha256: extraSync.modelSha256 || 'REPLACE_WITH_MODEL_SHA256',
  },
};

export const FALLBACK_ASSETS = {
  databaseModule: require('../../assets/db/survival_data.sqlite'),
  modelModule: require('../../assets/models/all-MiniLM-L6-v2.onnx'),
};
