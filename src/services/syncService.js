import * as FileSystem from 'expo-file-system';
import { Asset } from 'expo-asset';
import * as Crypto from 'expo-crypto';
import { FALLBACK_ASSETS, REMOTE_ASSETS } from '../config/syncConfig';
import { LOCAL_PATHS } from '../config/paths';

async function ensureDirectories() {
  await FileSystem.makeDirectoryAsync(LOCAL_PATHS.dbDir, { intermediates: true });
  await FileSystem.makeDirectoryAsync(LOCAL_PATHS.modelDir, { intermediates: true });
}

function hasRemoteAssetConfig(item) {
  return Boolean(item?.url && !item.url.includes('example.com') && item?.sha256 && !item.sha256.startsWith('REPLACE_WITH'));
}

async function hashFileSha256(uri) {
  try {
    const base64 = await FileSystem.readAsStringAsync(uri, {
      encoding: FileSystem.EncodingType.Base64,
    });

    return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, base64);
  } catch {
    return null;
  }
}

async function verifyChecksumIfProvided(uri, expectedHash) {
  if (!expectedHash || expectedHash.startsWith('REPLACE_WITH')) {
    return true;
  }

  const hash = await hashFileSha256(uri);
  if (!hash) {
    return false;
  }

  return hash.toLowerCase() === expectedHash.toLowerCase();
}

async function copyBundledAsset(assetModuleId, destinationUri) {
  const asset = Asset.fromModule(assetModuleId);
  await asset.downloadAsync();

  if (!asset.localUri) {
    throw new Error('Bundled asset URI was not available after download.');
  }

  await FileSystem.copyAsync({
    from: asset.localUri,
    to: destinationUri,
  });
}

async function downloadAsset(remoteConfig, destinationUri, fallbackModuleId) {
  if (hasRemoteAssetConfig(remoteConfig)) {
    const result = await FileSystem.downloadAsync(remoteConfig.url, destinationUri);
    const valid = await verifyChecksumIfProvided(result.uri, remoteConfig.sha256);

    if (!valid) {
      throw new Error(`Checksum verification failed for ${destinationUri}`);
    }

    return { source: 'remote', uri: result.uri };
  }

  await copyBundledAsset(fallbackModuleId, destinationUri);
  return { source: 'fallback', uri: destinationUri };
}

export async function syncCoreAssets(onProgress) {
  await ensureDirectories();

  const update = (status, progress) => {
    if (typeof onProgress === 'function') {
      onProgress({ status, progress });
    }
  };

  update('Preparing local directories...', 0.1);

  const dbResult = await downloadAsset(
    REMOTE_ASSETS.database,
    LOCAL_PATHS.databaseFileUri,
    FALLBACK_ASSETS.databaseModule,
  );

  update('Database ready. Fetching model...', 0.6);

  const modelResult = await downloadAsset(
    REMOTE_ASSETS.model,
    LOCAL_PATHS.modelFileUri,
    FALLBACK_ASSETS.modelModule,
  );

  update('Offline assets ready.', 1);

  return {
    database: dbResult,
    model: modelResult,
    paths: {
      database: LOCAL_PATHS.databaseFileUri,
      model: LOCAL_PATHS.modelFileUri,
    },
  };
}

export async function checkLocalAssetsExist() {
  const [dbInfo, modelInfo] = await Promise.all([
    FileSystem.getInfoAsync(LOCAL_PATHS.databaseFileUri),
    FileSystem.getInfoAsync(LOCAL_PATHS.modelFileUri),
  ]);

  return {
    isReady: Boolean(dbInfo.exists && modelInfo.exists),
    databaseExists: dbInfo.exists,
    modelExists: modelInfo.exists,
  };
}
