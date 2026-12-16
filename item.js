
const mongoose = require("mongoose");

const itemSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    itemName: {
        type: String,
        required: true,
        trim: true
    },

    itemType: {
        type: String,
        enum: ["Lost", "Found"],
        required: true
    },

    category: {
        type: String,
        required: true
    },

    location: {
        type: String,
        required: true
    },

    itemDate: {
        type: Date,
        required: true
    },

    description: {
        type: String,
        required: true
    },

    imagePath: {
        type: String,
        default: ""
    },

    status: {
        type: String,
        enum: ["Active", "Reunited"],
        default: "Active"
    },
    approvalStatus: {
        type: String,
        enum: ["Pending", "Approved","Rejected"],
        default: "Pending"
    }
},{ timestamps: true });

module.exports = mongoose.model("Item", itemSchema);
