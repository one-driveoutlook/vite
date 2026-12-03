require("dotenv").config();

const express = require("express");
const multer = require("multer");
const jwt = require("jsonwebtoken");
const path = require("path");
const { randomUUID } = require("crypto");

const db = require("./db");
const { s3, bucketName } = require("./s3");

const {
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand
} = require("@aws-sdk/client-s3");

const router = express.Router();

// Keep uploaded files in memory temporarily.
// Limit each upload to 25 MB.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 25 * 1024 * 1024,
    files: 1
  }
});

// Authenticate every file and folder request.
function authenticate(req, res, next) {
  const token = req.cookies?.mydrive_token;

  if (!token) {
    return res.status(401).json({ error: "Please sign in first." });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const userId = Number(decoded.id ?? decoded.userId ?? decoded.sub);

    if (!Number.isSafeInteger(userId) || userId <= 0) {
      return res.status(401).json({ error: "Invalid login session." });
    }

    const user = db.prepare("SELECT id FROM users WHERE id = ?").get(userId);

    if (!user) {
      return res.status(401).json({ error: "Account not found." });
    }

    req.user = user;
    next();
  } catch {
    return res.status(401).json({ error: "Your session has expired. Please sign in again." });
  }
}

router.use(authenticate);

// Validate a folder belongs to the signed-in user.
function getOwnedFolder(folderId, userId) {
  if (folderId === null || folderId === undefined || folderId === "") {
    return null;
  }

  const id = Number(folderId);

  if (!Number.isSafeInteger(id) || id <= 0) {
    return false;
  }

  return db.prepare(
    "SELECT id FROM folders WHERE id = ? AND user_id = ?"
  ).get(id, userId) || false;
}

// List files and folders in the current folder.
router.get("/", (req, res) => {
  const folderId = req.query.folderId || null;
  const userId = req.user.id;

  if (folderId && !getOwnedFolder(folderId, userId)) {
    return res.status(404).json({ error: "Folder not found." });
  }

  const folders = db.prepare(`
    SELECT id, name, parent_id, created_at
    FROM folders
    WHERE user_id = ?
      AND parent_id IS ?
    ORDER BY name COLLATE NOCASE
  `).all(userId, folderId ? Number(folderId) : null);

  const files = db.prepare(`
    SELECT id, name, mime_type, size, created_at, folder_id
    FROM files
    WHERE user_id = ?
      AND folder_id IS ?
    ORDER BY name COLLATE NOCASE
  `).all(userId, folderId ? Number(folderId) : null);

  res.json({ folders, files });
});

// Create a folder.
router.post("/folders", (req, res) => {
  const name = String(req.body.name || "").trim();
  const parentId = req.body.parentId || null;
  const userId = req.user.id;

  if (!name || name.length > 255) {
    return res.status(400).json({
      error: "Folder name must be between 1 and 255 characters."
    });
  }

  if (parentId && !getOwnedFolder(parentId, userId)) {
    return res.status(404).json({ error: "Parent folder not found." });
  }

  const result = db.prepare(`
    INSERT INTO folders (user_id, name, parent_id)
    VALUES (?, ?, ?)
  `).run(userId, name, parentId ? Number(parentId) : null);

  res.status(201).json({
    message: "Folder created.",
    folder: {
      id: Number(result.lastInsertRowid),
      name,
      parent_id: parentId ? Number(parentId) : null
    }
  });
});

// Upload a file to S3 and record its details in SQLite.
router.post("/upload", upload.single("file"), async (req, res) => {
  const userId = req.user.id;

  if (!req.file) {
    return res.status(400).json({ error: "Choose a file to upload." });
  }

  const folderId = req.body.folderId || null;

  if (folderId && !getOwnedFolder(folderId, userId)) {
    return res.status(404).json({ error: "Destination folder not found." });
  }

  const originalName = path.basename(req.file.originalname).trim();

  if (!originalName || originalName.length > 255) {
    return res.status(400).json({ error: "Invalid file name." });
  }

  // The server generates the storage key. Users cannot choose S3 paths.
  const s3Key = `${userId}/${randomUUID()}`;

  try {
    await s3.send(new PutObjectCommand({
      Bucket: bucketName,
      Key: s3Key,
      Body: req.file.buffer,
      ContentType: req.file.mimetype || "application/octet-stream"
    }));

    try {
      const result = db.prepare(`
        INSERT INTO files
          (user_id, folder_id, name, s3_key, mime_type, size)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(
        userId,
        folderId ? Number(folderId) : null,
        originalName,
        s3Key,
        req.file.mimetype || "application/octet-stream",
        req.file.size
      );

      return res.status(201).json({
        message: "File uploaded successfully.",
        file: {
          id: Number(result.lastInsertRowid),
          name: originalName,
          size: req.file.size,
          mime_type: req.file.mimetype,
          folder_id: folderId ? Number(folderId) : null
        }
      });
    } catch (databaseError) {
      // Clean up the S3 object if its database record could not be saved.
      await s3.send(new DeleteObjectCommand({
        Bucket: bucketName,
        Key: s3Key
      }));
      throw databaseError;
    }
  } catch (error) {
    console.error("Upload failed:", error);
    return res.status(500).json({ error: "File upload failed." });
  }
});

// Download a file after checking ownership.
router.get("/:id/download", async (req, res) => {
  const fileId = Number(req.params.id);

  if (!Number.isSafeInteger(fileId) || fileId <= 0) {
    return res.status(400).json({ error: "Invalid file ID." });
  }

  const file = db.prepare(`
    SELECT * FROM files
    WHERE id = ? AND user_id = ?
  `).get(fileId, req.user.id);

  if (!file) {
    return res.status(404).json({ error: "File not found." });
  }

  try {
    const result = await s3.send(new GetObjectCommand({
      Bucket: bucketName,
      Key: file.s3_key
    }));

    res.setHeader(
      "Content-Type",
      file.mime_type || "application/octet-stream"
    );
    res.setHeader("Content-Length", file.size);
    res.setHeader(
      "Content-Disposition",
      `attachment; filename*=UTF-8''${encodeURIComponent(file.name)}`
    );

    result.Body.on("error", (error) => {
      console.error("Download stream failed:", error);
      if (!res.headersSent) res.status(500).end("Download failed.");
      else res.destroy(error);
    });

    result.Body.pipe(res);
  } catch (error) {
    console.error("Download failed:", error);
    if (!res.headersSent) {
      res.status(500).json({ error: "File download failed." });
    }
  }
});

// Rename a file.
router.patch("/:id", (req, res) => {
  const fileId = Number(req.params.id);
  const name = String(req.body.name || "").trim();

  if (!Number.isSafeInteger(fileId) || fileId <= 0) {
    return res.status(400).json({ error: "Invalid file ID." });
  }

  if (!name || name.length > 255) {
    return res.status(400).json({ error: "Invalid file name." });
  }

  const result = db.prepare(`
    UPDATE files
    SET name = ?
    WHERE id = ? AND user_id = ?
  `).run(name, fileId, req.user.id);

  if (result.changes === 0) {
    return res.status(404).json({ error: "File not found." });
  }

  res.json({ message: "File renamed successfully.", id: fileId, name });
});

// Delete a file from S3 and SQLite.
router.delete("/:id", async (req, res) => {
  const fileId = Number(req.params.id);

  if (!Number.isSafeInteger(fileId) || fileId <= 0) {
    return res.status(400).json({ error: "Invalid file ID." });
  }

  const file = db.prepare(`
    SELECT * FROM files
    WHERE id = ? AND user_id = ?
  `).get(fileId, req.user.id);

  if (!file) {
    return res.status(404).json({ error: "File not found." });
  }

  try {
    await s3.send(new DeleteObjectCommand({
      Bucket: bucketName,
      Key: file.s3_key
    }));

    db.prepare(`
      DELETE FROM files
      WHERE id = ? AND user_id = ?
    `).run(fileId, req.user.id);

    res.json({ message: "File deleted successfully." });
  } catch (error) {
    console.error("Delete failed:", error);
    res.status(500).json({ error: "File deletion failed." });
  }
});

// Rename a folder.
router.patch("/folders/:id", (req, res) => {
  const folderId = Number(req.params.id);
  const name = String(req.body.name || "").trim();

  if (!Number.isSafeInteger(folderId) || folderId <= 0) {
    return res.status(400).json({ error: "Invalid folder ID." });
  }

  if (!name || name.length > 255) {
    return res.status(400).json({ error: "Invalid folder name." });
  }

  const result = db.prepare(`
    UPDATE folders
    SET name = ?
    WHERE id = ? AND user_id = ?
  `).run(name, folderId, req.user.id);

  if (result.changes === 0) {
    return res.status(404).json({ error: "Folder not found." });
  }

  res.json({ message: "Folder renamed successfully.", id: folderId, name });
});

// Delete an empty folder.
router.delete("/folders/:id", (req, res) => {
  const folderId = Number(req.params.id);

  if (!Number.isSafeInteger(folderId) || folderId <= 0) {
    return res.status(400).json({ error: "Invalid folder ID." });
  }

  const folder = db.prepare(`
    SELECT id FROM folders
    WHERE id = ? AND user_id = ?
  `).get(folderId, req.user.id);

  if (!folder) {
    return res.status(404).json({ error: "Folder not found." });
  }

  const hasFiles = db.prepare(`
    SELECT id FROM files WHERE folder_id = ? AND user_id = ? LIMIT 1
  `).get(folderId, req.user.id);

  const hasFolders = db.prepare(`
    SELECT id FROM folders WHERE parent_id = ? AND user_id = ? LIMIT 1
  `).get(folderId, req.user.id);

  if (hasFiles || hasFolders) {
    return res.status(409).json({
      error: "This folder is not empty. Move or delete its contents first."
    });
  }

  db.prepare(`
    DELETE FROM folders WHERE id = ? AND user_id = ?
  `).run(folderId, req.user.id);

  res.json({ message: "Folder deleted successfully." });
});

module.exports = router;
