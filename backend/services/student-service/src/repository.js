import {
  profiles,
  applications,
  files,
  roles,
  tickets,
} from "./db.js";

import { fail } from "./security.js";

import { randomUUID } from "node:crypto";

class StudentRepository {
  // Create a profile automatically on first access

  async ensure(account) {
    const result = await profiles.findOneAndUpdate(
      {
        _id: account.id,
      },
      {
        $setOnInsert: {
          firstName: account.firstName || "",
          lastName: account.lastName || "",

          phone: "",
          location: "",
          summary: "",

          skills: [],
          education: [],
          experience: [],

          saved: [],

          revision: 0,

          createdAt: new Date(),
          readAt: new Date(0),
        },
      },
      {
        upsert: true,
        returnDocument: "after",
      },
    );

    const { _id, ...profile } = result;

    return {
      ...profile,
      email: account.email,
    };
  }

  // Load student dashboard information

  async overview(account) {
    const owner = account.id;

    const [
      profile,
      internships,
      records,
      documents,
      messages,
    ] = await Promise.all([
      this.ensure(account),

      roles
        .find({
          published: true,

          deadline: {
            $gt: new Date(),
          },
        })
        .sort({ deadline: 1 })
        .toArray(),

      applications
        .find(
          { owner },
          {
            projection: {
              owner: 0,
              "cv.data": 0,
              profileSnapshot: 0,
            },
          },
        )
        .sort({ updatedAt: -1 })
        .toArray(),

      files
        .find(
          { owner },
          {
            projection: {
              _id: 0,
              owner: 0,
              data: 0,
            },
          },
        )
        .sort({ updatedAt: -1 })
        .toArray(),

      tickets
        .find(
          { owner },
          {
            projection: {
              owner: 0,
            },
          },
        )
        .sort({ updatedAt: -1 })
        .toArray(),
    ]);

    return {
      profile,

      roles: internships,

      applications: records,

      documents,

      tickets: messages,
    };
  }

  // Update student profile

  async saveProfile(owner, { revision, ...changes }) {
    const result = await profiles.updateOne(
      {
        _id: owner,
        revision,
      },
      {
        $set: {
          ...changes,
          updatedAt: new Date(),
        },

        $inc: {
          revision: 1,
        },
      },
    );

    if (!result.matchedCount) {
      fail(
        409,
        "Your profile changed. Refresh before editing.",
      );
    }
  }

  // Check whether an internship is open

  async openRole(id) {
    const role = await roles.findOne({
      _id: id,

      published: true,

      deadline: {
        $gt: new Date(),
      },
    });

    if (!role) {
      fail(404, "This internship is no longer open.");
    }

    return role;
  }

  // Save or remove an internship

  async bookmark(owner, id, save) {
    if (save) {
      await this.openRole(id);
    }

    const result = await profiles.updateOne(
      {
        _id: owner,
      },

      save
        ? {
            $addToSet: {
              saved: id,
            },
          }
        : {
            $pull: {
              saved: id,
            },
          },
    );

    if (!result.matchedCount) {
      fail(404, "Student profile not found.");
    }
  }

  // Apply for an internship

  async apply(account, roleId, { note, shareCV }) {
    const owner = account.id;

    const role = await this.openRole(roleId);

    const profile = await this.ensure(account);

    if (!profile.firstName || !profile.lastName) {
      fail(
        400,
        "Complete your first and last name in My Profile.",
      );
    }

    const cv = shareCV
      ? await files.findOne(
          {
            owner,
            slot: "cv",
          },
          {
            projection: {
              _id: 0,
              owner: 0,
            },
          },
        )
      : null;

    if (shareCV && !cv) {
      fail(400, "Please upload your CV first.");
    }

    const {
      firstName,
      lastName,
      email,
      phone,
      location,
      summary,
      skills,
      education,
      experience,
    } = profile;

    await applications.insertOne({
      _id: randomUUID(),

      owner,
      roleId,

      title: role.title,
      company: role.company,
      weeks: role.weeks,

      status: "Submitted",

      note,
      cv,

      profileSnapshot: {
        firstName,
        lastName,
        email,
        phone,
        location,
        summary,
        skills,
        education,
        experience,
      },

      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  // Withdraw an application

  async withdraw(owner, id) {
    const result = await applications.updateOne(
      {
        _id: id,

        owner,

        status: {
          $in: [
            "Submitted",
            "Shortlisted",
            "Interview",
          ],
        },
      },
      {
        $set: {
          status: "Withdrawn",
          updatedAt: new Date(),
        },

        $unset: {
          cv: "",
          profileSnapshot: "",
        },
      },
    );

    if (!result.matchedCount) {
      fail(
        409,
        "This application cannot be withdrawn.",
      );
    }
  }

  // Submit internship work

  async submit(owner, id, task, note) {
    const result = await applications.updateOne(
      {
        _id: id,

        owner,

        status: "Selected",

        tasks: {
          $elemMatch: {
            id: task,
            submittedOn: null,
          },
        },
      },
      {
        $set: {
          "tasks.$.note": note,

          "tasks.$.submittedOn": new Date(),

          "tasks.$.progress": 100,

          updatedAt: new Date(),
        },
      },
    );

    if (!result.matchedCount) {
      fail(
        409,
        "Task unavailable or already submitted.",
      );
    }
  }

  // Create support ticket

  async ticket(owner, message) {
    await tickets.insertOne({
      _id: randomUUID(),

      owner,

      status: "Open",

      message,

      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  // Close support ticket

  async close(owner, id) {
    const result = await tickets.updateOne(
      {
        _id: id,

        owner,

        status: {
          $ne: "Closed",
        },
      },
      {
        $set: {
          status: "Closed",
          updatedAt: new Date(),
        },
      },
    );

    if (!result.matchedCount) {
      fail(404, "Open ticket not found.");
    }
  }

  // Mark notifications as read

  async read(owner) {
    await profiles.updateOne(
      {
        _id: owner,
      },
      {
        $set: {
          readAt: new Date(),
        },
      },
    );
  }
}

export default new StudentRepository();