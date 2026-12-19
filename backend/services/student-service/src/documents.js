import { fileTypeFromBuffer } from "file-type";

import sharp from "sharp";
import { ObjectId } from "mongodb";

import { files } from "./db.js";

import { fail } from "./security.js";

function slotFor(req) {
  const slot = req.params.slot;

  if (!/^(photo|cv|doc[1-5])$/.test(slot)) {
    fail(400, "Invalid document slot.");
  }

  return {
    student_id: ObjectId.createFromHexString(
      req.student.id,
    ),
    slot,
  };
}

export async function upload(req, res) {
  const target = slotFor(req);

  if (!Buffer.isBuffer(req.body) || !req.body.length) {
    fail(400, "Choose a file.");
  }

  let title;

  try {
    title = decodeURIComponent(
      req.get("X-File-Name") || "",
    );
  } catch {
    fail(400, "Invalid filename.");
  }

  if (
    !title ||
    title.length > 160 ||
    /[\p{Cc}\\/]/u.test(title)
  ) {
    fail(400, "Invalid filename.");
  }

  let data = req.body;

  const format = await fileTypeFromBuffer(data).catch(
    () => null,
  );

  const ext = title.split(".").pop().toLowerCase();

  let mime = "application/octet-stream";

  if (target.slot === "photo") {
    if (
      !["png", "jpg", "webp"].includes(format?.ext)
    ) {
      fail(
        415,
        "Choose a JPEG, PNG or WebP image.",
      );
    }

    try {
      data = await sharp(data, {
        limitInputPixels: 20000000,
      })
        .rotate()
        .resize(320, 320)
        .webp()
        .toBuffer();
    } catch {
      fail(400, "Invalid or oversized image.");
    }

    title = "photo.webp";

    mime = "image/webp";
  } else if (
    !title.includes(".") ||
    !["pdf", "doc", "docx"].includes(ext) ||
    !(
      ext === format?.ext ||
      (ext === "doc" &&
        format?.ext === "cfb" &&
        data.includes(
          Buffer.from("WordDocument", "utf16le"),
        ))
    )
  ) {
    fail(
      415,
      "Choose a valid PDF, DOC or DOCX document.",
    );
  }

  await files.updateOne(
    target,
    {
      $set: {
        ...target,

        original_filename: title,
        mime_type: mime,
        data,

        size: data.length,

        updated_at: new Date(),
      },
      $setOnInsert: {
        created_at: new Date(),
      },
    },
    {
      upsert: true,
    },
  );

  res.sendStatus(204);
}

export async function download(req, res) {
  const file = await files.findOne(slotFor(req));

  if (!file) {
    fail(404, "File not found.");
  }

  res.set("X-Content-Type-Options", "nosniff");

  if (file.slot !== "photo") {
    res.attachment(file.original_filename);
  }

  res.type(file.mime_type);

  res.send(Buffer.from(file.data.buffer));
}

export async function remove(req, res) {
  await files.deleteOne(slotFor(req));

  res.sendStatus(204);
}
