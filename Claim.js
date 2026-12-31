
const mongoose = require("mongoose");

const claimSchema = new mongoose.Schema({
    itemId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Item",
        required: true
    },

    claimantId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    claimMessage: {
        type: String,
        required: true,
        trim: true
    },

    status: {
        type: String,
        enum: ["Pending", "Approved", "Rejected"],
        default: "Pending"
    }

}, { timestamps: true });

module.exports = mongoose.model("Claim", claimSchema);
