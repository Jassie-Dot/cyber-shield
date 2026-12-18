/**
 * CYBER SHIELD — MongoDB Atlas Connection & Deepfake Video Storage (GridFS + Config)
 */

const { MongoClient, GridFSBucket, ObjectId, Binary } = require('mongodb');

const CONFIG_COLLECTION = 'deepfake_config';
const CHUNKS_COLLECTION = 'deepfake_upload_chunks';
const GRIDFS_BUCKET = 'deepfake_videos';
const ACTIVE_DOC_ID = 'active_video';

function getMongoUri() {
  return (process.env.MONGODB_URI || '').trim();
}

function getDbName() {
  return (process.env.MONGODB_DB_NAME || 'cyber_shield').trim();
}

function isMongoConfigured() {
  const uri = getMongoUri();
  if (!uri) return false;
  if (uri.includes('<cluster-host>') || uri.includes('your_mongodb_uri')) return false;
  return uri.startsWith('mongodb://') || uri.startsWith('mongodb+srv://');
}

async function getDb() {
  if (!isMongoConfigured()) {
    throw new Error('MONGODB_URI is not configured with a valid MongoDB Atlas connection string');
  }

  if (!globalThis.__cyberShieldMongo) {
    globalThis.__cyberShieldMongo = { clientPromise: null };
  }

  if (!globalThis.__cyberShieldMongo.clientPromise) {
    const client = new MongoClient(getMongoUri(), {
      maxPoolSize: 5,
      serverSelectionTimeoutMS: 6000
    });
    globalThis.__cyberShieldMongo.clientPromise = client.connect().catch((err) => {
      globalThis.__cyberShieldMongo.clientPromise = null;
      throw err;
    });
  }

  const client = await globalThis.__cyberShieldMongo.clientPromise;
  return { client, db: client.db(getDbName()) };
}

async function deletePreviousGridFsFile(db, configDoc) {
  if (!configDoc || !configDoc.gridfsFileId) return;
  try {
    const bucket = new GridFSBucket(db, { bucketName: GRIDFS_BUCKET });
    const fileId =
      typeof configDoc.gridfsFileId === 'string'
        ? new ObjectId(configDoc.gridfsFileId)
        : configDoc.gridfsFileId;
    await bucket.delete(fileId);
  } catch {
    // Ignore missing GridFS file on cleanup
  }
}

async function getActiveVideoConfig() {
  if (!isMongoConfigured()) {
    return { mode: 'default', mongoConfigured: false };
  }

  try {
    const { db } = await getDb();
    const doc = await db.collection(CONFIG_COLLECTION).findOne({ _id: ACTIVE_DOC_ID });
    if (!doc) {
      return { mode: 'default', mongoConfigured: true };
    }
    return {
      mongoConfigured: true,
      mode: doc.mode || 'default',
      gridfsFileId: doc.gridfsFileId ? String(doc.gridfsFileId) : null,
      externalUrl: doc.externalUrl || null,
      fileName: doc.fileName || null,
      contentType: doc.contentType || 'video/mp4',
      sizeBytes: doc.sizeBytes || null,
      updatedAt: doc.updatedAt || null
    };
  } catch (err) {
    return {
      mode: 'default',
      mongoConfigured: true,
      connectionError: err.message || 'MongoDB connection failed'
    };
  }
}

async function saveUploadChunk({ uploadId, chunkIndex, totalChunks, dataBase64, fileName, contentType, totalBytes }) {
  if (!uploadId || typeof uploadId !== 'string') throw new Error('uploadId is required');
  if (!Number.isInteger(chunkIndex) || chunkIndex < 0) throw new Error('Invalid chunkIndex');
  if (!Number.isInteger(totalChunks) || totalChunks < 1 || totalChunks > 100) {
    throw new Error('Invalid totalChunks');
  }
  if (!dataBase64 || typeof dataBase64 !== 'string') throw new Error('Chunk data is required');

  const buf = Buffer.from(dataBase64, 'base64');
  if (!buf.length || buf.length > 3 * 1024 * 1024) {
    throw new Error('Invalid chunk size');
  }

  const { db } = await getDb();
  await db.collection(CHUNKS_COLLECTION).updateOne(
    { uploadId, chunkIndex },
    {
      $set: {
        uploadId,
        chunkIndex,
        totalChunks,
        fileName: String(fileName || 'deepfake-video.mp4').slice(0, 140),
        contentType: 'video/mp4',
        totalBytes: Number(totalBytes) || 0,
        data: new Binary(buf),
        createdAt: new Date()
      }
    },
    { upsert: true }
  );

  return { ok: true, uploadId, chunkIndex, receivedBytes: buf.length };
}

async function finalizeChunkedUpload(uploadId) {
  if (!uploadId || typeof uploadId !== 'string') throw new Error('uploadId is required');
  const { db } = await getDb();

  const chunks = await db
    .collection(CHUNKS_COLLECTION)
    .find({ uploadId })
    .sort({ chunkIndex: 1 })
    .toArray();

  if (!chunks.length) {
    throw new Error('No uploaded chunks found for this uploadId');
  }

  const expectedTotal = chunks[0].totalChunks;
  if (chunks.length !== expectedTotal) {
    throw new Error(`Incomplete upload: expected ${expectedTotal} chunks, got ${chunks.length}`);
  }

  for (let i = 0; i < expectedTotal; i += 1) {
    if (chunks[i].chunkIndex !== i) {
      throw new Error(`Missing chunk index ${i}`);
    }
  }

  const fileName = chunks[0].fileName || 'deepfake-video.mp4';
  const bucket = new GridFSBucket(db, { bucketName: GRIDFS_BUCKET });
  const existingConfig = await db.collection(CONFIG_COLLECTION).findOne({ _id: ACTIVE_DOC_ID });

  let totalWritten = 0;
  const uploadStream = bucket.openUploadStream(fileName, {
    contentType: 'video/mp4',
    metadata: { uploadedAt: new Date().toISOString() }
  });

  await new Promise((resolve, reject) => {
    uploadStream.on('finish', resolve);
    uploadStream.on('error', reject);
    for (const chunk of chunks) {
      let raw;
      if (chunk.data && Buffer.isBuffer(chunk.data.buffer)) {
        raw =
          typeof chunk.data.position === 'number'
            ? chunk.data.buffer.subarray(0, chunk.data.position)
            : chunk.data.buffer;
      } else {
        raw = Buffer.from(chunk.data);
      }
      totalWritten += raw.length;
      uploadStream.write(raw);
    }
    uploadStream.end();
  });

  const newFileId = uploadStream.id;
  const updatedAt = new Date().toISOString();

  await db.collection(CONFIG_COLLECTION).updateOne(
    { _id: ACTIVE_DOC_ID },
    {
      $set: {
        mode: 'gridfs',
        gridfsFileId: newFileId,
        externalUrl: null,
        fileName,
        contentType: 'video/mp4',
        sizeBytes: totalWritten,
        updatedAt
      }
    },
    { upsert: true }
  );

  await deletePreviousGridFsFile(db, existingConfig);
  await db.collection(CHUNKS_COLLECTION).deleteMany({ uploadId });

  return {
    ok: true,
    mode: 'gridfs',
    fileName,
    sizeBytes: totalWritten,
    updatedAt
  };
}

async function setExternalVideoUrl(rawUrl) {
  if (typeof rawUrl !== 'string' || !rawUrl.trim()) {
    throw new Error('Video URL is required');
  }
  let parsed;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    throw new Error('Invalid video URL');
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Video URL must use http:// or https://');
  }

  const { db } = await getDb();
  const existingConfig = await db.collection(CONFIG_COLLECTION).findOne({ _id: ACTIVE_DOC_ID });
  const updatedAt = new Date().toISOString();

  await db.collection(CONFIG_COLLECTION).updateOne(
    { _id: ACTIVE_DOC_ID },
    {
      $set: {
        mode: 'url',
        gridfsFileId: null,
        externalUrl: parsed.href,
        fileName: parsed.pathname.split('/').pop() || 'external-video.mp4',
        contentType: 'video/mp4',
        sizeBytes: null,
        updatedAt
      }
    },
    { upsert: true }
  );

  await deletePreviousGridFsFile(db, existingConfig);

  return {
    ok: true,
    mode: 'url',
    externalUrl: parsed.href,
    updatedAt
  };
}

async function resetToDefaultVideo() {
  const { db } = await getDb();
  const existingConfig = await db.collection(CONFIG_COLLECTION).findOne({ _id: ACTIVE_DOC_ID });
  const updatedAt = new Date().toISOString();

  await db.collection(CONFIG_COLLECTION).updateOne(
    { _id: ACTIVE_DOC_ID },
    {
      $set: {
        mode: 'default',
        gridfsFileId: null,
        externalUrl: null,
        fileName: 'deepfake-emergency.mp4',
        contentType: 'video/mp4',
        sizeBytes: null,
        updatedAt
      }
    },
    { upsert: true }
  );

  await deletePreviousGridFsFile(db, existingConfig);

  return {
    ok: true,
    mode: 'default',
    updatedAt
  };
}

async function streamGridFsVideo(req, res, fileIdStr) {
  const { db } = await getDb();
  const fileId = new ObjectId(fileIdStr);
  const files = await db.collection(`${GRIDFS_BUCKET}.files`).find({ _id: fileId }).toArray();
  if (!files.length) {
    return false;
  }

  const fileDoc = files[0];
  const fileSize = fileDoc.length;
  const contentType = fileDoc.contentType || 'video/mp4';
  const bucket = new GridFSBucket(db, { bucketName: GRIDFS_BUCKET });
  const rangeHeader = req.headers.range;

  if (rangeHeader) {
    const match = /bytes=(\d+)-(\d*)/.exec(rangeHeader);
    if (!match) {
      res.writeHead(416, { 'Content-Range': `bytes */${fileSize}` });
      res.end();
      return true;
    }
    const start = parseInt(match[1], 10);
    const end = match[2] ? Math.min(parseInt(match[2], 10), fileSize - 1) : fileSize - 1;
    if (start >= fileSize || start > end) {
      res.writeHead(416, { 'Content-Range': `bytes */${fileSize}` });
      res.end();
      return true;
    }

    res.writeHead(206, {
      'Content-Range': `bytes ${start}-${end}/${fileSize}`,
      'Accept-Ranges': 'bytes',
      'Content-Length': end - start + 1,
      'Content-Type': contentType,
      'Cache-Control': 'no-store'
    });
    bucket.openDownloadStream(fileId, { start, end: end + 1 }).pipe(res);
    return true;
  }

  res.writeHead(200, {
    'Accept-Ranges': 'bytes',
    'Content-Length': fileSize,
    'Content-Type': contentType,
    'Cache-Control': 'no-store'
  });
  bucket.openDownloadStream(fileId).pipe(res);
  return true;
}

module.exports = {
  isMongoConfigured,
  getActiveVideoConfig,
  saveUploadChunk,
  finalizeChunkedUpload,
  setExternalVideoUrl,
  resetToDefaultVideo,
  streamGridFsVideo
};
