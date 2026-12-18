import {
  connectDB,
  client,
  applications,
  tickets,
} from "../src/db.js";

import { randomUUID } from "node:crypto";

const [action, id, ...args] =
  process.argv.slice(2);

const now = new Date();

function check(value, message) {
  if (!value) {
    throw new Error(message);
  }
}

async function updateApplication(
  filter,
  changes,
) {
  const result = await applications.updateOne(
    filter,
    changes,
  );

  check(
    result.matchedCount,
    "Application unavailable or invalid status.",
  );

  console.log("Application updated", id);
}

try {
  await connectDB();

  if (action === "list") {
    const records = await applications
      .find(
        {},
        {
          projection: {
            _id: 1,
            title: 1,
            company: 1,
            status: 1,
            "profileSnapshot.email": 1,
          },
        },
      )
      .toArray();

    console.table(records);

    const messages = await tickets
      .find(
        {
          status: {
            $ne: "Closed",
          },
        },
        {
          projection: {
            _id: 1,
            message: 1,
            status: 1,
          },
        },
      )
      .toArray();

    console.table(messages);
  } else if (action === "stage") {
    const [status, mentor = "Supervisor"] = args;

    check(
      id &&
        [
          "Shortlisted",
          "Interview",
          "Selected",
          "Rejected",
        ].includes(status),

      "Provide an application ID and valid status.",
    );

    const patch = {
      status,

      updatedAt: now,
    };

    if (status === "Selected") {
      patch.mentor = mentor;

      patch.startedAt = now;

      patch.tasks = [];
    }

    await updateApplication(
      {
        _id: id,

        status: {
          $in: [
            "Submitted",
            "Shortlisted",
            "Interview",
          ],
        },
      },
      {
        $set: patch,
      },
    );
  } else if (action === "task") {
    const [title, due] = args;

    check(
      id &&
        title &&
        due &&
        Number.isFinite(Date.parse(due)),

      "Provide application ID, task title and deadline.",
    );

    await updateApplication(
      {
        _id: id,

        status: "Selected",
      },
      {
        $push: {
          tasks: {
            id: randomUUID(),

            title,

            due,

            progress: 0,

            submittedOn: null,
          },
        },

        $set: {
          updatedAt: now,
        },
      },
    );
  } else if (action === "review") {
    const application = await applications.findOne(
      {
        _id: id,
      },
      {
        projection: {
          tasks: 1,
          note: 1,
          status: 1,
        },
      },
    );

    console.dir(application, {
      depth: null,
    });
  } else if (action === "feedback") {
    const [grade, feedback] = args;

    check(
      grade && feedback,

      "Provide grade and feedback.",
    );

    await updateApplication(
      {
        _id: id,

        status: "Selected",
      },
      {
        $set: {
          grade,

          feedback,

          feedbackAt: now,

          updatedAt: now,
        },
      },
    );
  } else if (action === "reply") {
    check(
      id && args.length,

      "Provide ticket ID and reply.",
    );

    const result = await tickets.updateOne(
      {
        _id: id,

        status: {
          $ne: "Closed",
        },
      },
      {
        $set: {
          reply: args.join(" "),

          status: "Answered",

          updatedAt: now,
        },
      },
    );

    check(
      result.matchedCount,

      "Ticket not found.",
    );

    console.log("Support reply saved.");
  } else {
    console.log(
      "Available commands: list, stage, task, review, feedback, reply",
    );
  }
} finally {
  await client.close();
}