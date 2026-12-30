const mongoose = require("mongoose");

const BlacklistTokenSchema = new mongoose.Schema(
  {
    token: {
      type: String,
      required: true,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
  },
  { timestamps: true },
);

BlacklistTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const TokenBlacklistModel = mongoose.model(
  "blacklistTokens",
  BlacklistTokenSchema,
);

module.exports = TokenBlacklistModel;
