
require("dotenv").config();

const express = require("express");
const path = require("path");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");

const User = require("./models/User");
const Item = require("./models/item");
const Claim = require("./models/Claim");
const app = express();
app.use(express.static(__dirname, { index: false }));

app.get("/", (req, res) => {
    res.send("Campus Find Bankend API is running!");
    // res.sendFile(path.join(__dirname, "login.html"));
});

app.use(cors());
app.use(express.json());

// JWT Authentication Middleware
function authenticateToken(req, res, next) {
    const authHeader = req.headers["authorization"];

    const token = authHeader && authHeader.split(" ")[1];

    if (!token) {
        return res.status(401).json({
            message: "Please login first"
        });
    }

    jwt.verify(token, process.env.JWT_SECRET, (error, decoded) => {
        if (error) {
            return res.status(403).json({
                message: "Invalid or expired token"
            });
        }

        req.user = decoded;
        next();
    });
}
async function requireAdmin(req, res, next) {
    try {
        const user = await User.findById(req.user.userId);

        if (!user || user.role !== "Admin") {
            return res.status(403).json({
                message: "Access denied. Admin only."
            });
        }

        next();

    } catch (error) {
        res.status(500).json({
            message: "Admin verification failed"
        });
    }
}

// Registration API
app.post("/register", async (req, res) => {
    try {
        const { fullName,email, password } = req.body;

        if (!fullName || !email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must be at least 8 characters"
            });
        }

        const existingUser = await User.findOne({
            email: email.toLowerCase().trim()
        });

        if (existingUser) {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = new User({
            fullName:fullName,
            email:email.toLowerCase().trim(),
            password: hashedPassword
        });

        await newUser.save();

        res.status(201).json({
            message: "Registration successful!"
        });

    } catch (error) {
        console.log("Registration Error:", error);

        res.status(500).json({
            message: "Registration failed"
        });
    }
});
// Login API
app.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        const user = await User.findOne({
            email: email.toLowerCase().trim()
        });

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const token = jwt.sign(
            { userId: user._id },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.json({
            message: "Login successful!",
            token: token,
            user: {
                id: user._id,
                email: user.email,
                role:user.role
            }
        });

    } catch (error) {
        console.log("Login Error:", error);

        res.status(500).json({
            message: "Login failed"
        });
    }
});   

// Report Item API
app.post("/report-item", authenticateToken, async (req, res) => {
    try {
        const userId = req.user.userId;
        const {
            itemName,
            itemType,
            category,
            location,
            itemDate,
            description,
            imagePath
        } = req.body;

        if (
            !itemName ||
            !itemType ||
            !category ||
            !location ||
            !itemDate ||
            !description
        ) {
            return res.status(400).json({
                message: "Please fill all required fields"
            });
        }

        if (!mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(400).json({
                message: "Invalid user ID"
            });
        }

        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        const newItem = new Item({
            userId,
            itemName,
            itemType,
            category,
            location,
            itemDate,
            description,
            imagePath: imagePath || ""
        });

        await newItem.save();

        res.status(201).json({
            message: "Item reported successfully!",
            item: newItem
        });

    } catch (error) {
        console.log("Report Item Error:", error);

        res.status(500).json({
            message: "Failed to report item"
        });
    }
});


// Get My Reports API
app.get("/my-reports", authenticateToken, async (req, res) => {
    try {
        const userId = req.user.userId;

console.log("JWT User ID:", userId);

const reports = await Item.find({
    userId: new mongoose.Types.ObjectId(userId)
}).sort({ createdAt: -1 });

console.log("Reports Found:", reports.length);

        res.json({
            message: "My Reports fetched successfully",
            reports: reports
        });

    } catch (error) {
        console.log("My Reports Error:", error);

        res.status(500).json({
            message: "Failed to fetch reports"
        });
    }
})
// Admin Dashboard - Get All Reports
app.get("/admin/reports", authenticateToken, requireAdmin, async (req, res) => {
    try {
        const reports = await Item.find()
            .populate("userId", "fullName email")
            .sort({ createdAt: -1 });

        res.json(reports);

    } catch (error) {
        console.log("Admin Reports Error:", error);

        res.status(500).json({
            message: "Failed to fetch reports"
        });
    }
});
// Explore Items - Get Approved Reports
app.get("/explore/items", async (req, res) => {
    try {
        const items = await Item.find({
            approvalStatus: "Approved"
        })
        .select("-userId")
        .sort({ createdAt: -1 });

        res.json(items);

    } catch (error) {
        console.log("Explore Items Error:", error);

        res.status(500).json({
            message: "Failed to load explore items"
        });
    }
});
// Admin - Update Report Approval Status
app.put("/admin/reports/:id/approval", authenticateToken, requireAdmin, async (req, res) => {
    try {
        const { status } = req.body;
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid report ID"
            });
        }

        if (!["Pending", "Approved", "Rejected"].includes(status)) {
            return res.status(400).json({
                message: "Invalid approval status"
            });
        }

        const report = await Item.findByIdAndUpdate(
            id,
            { approvalStatus: status },
            { new: true, runValidators: true }
        );

        if (!report) {
            return res.status(404).json({
                message: "Report not found"
            });
        }

        res.json({
            message: "Approval status updated successfully",
            report
        });

    } catch (error) {
        console.log("Approval Update Error:", error);
        res.status(500).json({
            message: "Failed to update approval status"
        });
    }
});
// Admin - Update Item Status
app.put("/admin/reports/:id/status", authenticateToken, requireAdmin, async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid report ID"
            });
        }

        if (!["Active", "Reunited"].includes(status)) {
            return res.status(400).json({
                message: "Invalid item status"
            });
        }

        const report = await Item.findByIdAndUpdate(
            id,
            { status: status },
            { new: true, runValidators: true }
        );

        if (!report) {
            return res.status(404).json({
                message: "Report not found"
            });
        }

        res.json({
            message: "Item status updated successfully",
            report
        });

    } catch (error) {
        console.log("Status Update Error:", error);

        res.status(500).json({
            message: "Failed to update item status"
        });
    }
});
// Admin - Delete Any Report
app.delete("/admin/reports/:id", authenticateToken, requireAdmin, async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid report ID"
            });
        }

        const report = await Item.findByIdAndDelete(id);

        if (!report) {
            return res.status(404).json({
                message: "Report not found"
            });
        }

        res.json({
            message: "Report deleted successfully"
        });

    } catch (error) {
        console.log("Admin Delete Error:", error);

        res.status(500).json({
            message: "Failed to delete report"
        });
    }
});

 // Delete My Report API
 console.log("DELETE ROUTE REGISTERED");
app.delete("/my-reports/:id",authenticateToken, async (req, res) => {
    console.log("DELETE ROUTE HIT");
    try {
        const { id } = req.params;
        const { userId } = req.user.userId;

        if (
            !mongoose.Types.ObjectId.isValid(id) ) {
            return res.status(400).json({
                message: "Invalid ID"
            });
        }

        const deletedItem = await Item.findOneAndDelete({
            _id: id,
            userId: userId
        });

        if (!deletedItem) {
            return res.status(404).json({
                message: "Report not found"
            });
        }

        res.json({
            message: "Report deleted successfully!"
        });

    } catch (error) {
        console.log("Delete Error:", error);

        res.status(500).json({
            message: "Failed to delete report"
        });
    }
});
// Update My Report API
app.put("/my-reports/:id",authenticateToken, async (req, res) => {
    try {
        const { id } = req.params;
        const { userId } = req.user.userId;

        const {
            itemName,
            itemType,
            category,
            location,
            itemDate,
            description
        } = req.body;

        if (
            !mongoose.Types.ObjectId.isValid(id)
        ) {
            return res.status(400).json({
                message: "Invalid ID"
            });
        }

        if (
            !itemName ||
            !itemType ||
            !category ||
            !location ||
            !itemDate ||
            !description
        ) {
            return res.status(400).json({
                message: "Please fill all required fields"
            });
        }

        const updatedItem = await Item.findOneAndUpdate(
            {
                _id: id,
                userId: userId
            },
            {
                itemName,
                itemType,
                category,
                location,
                itemDate,
                description
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedItem) {
            return res.status(404).json({
                message: "Report not found"
            });
        }

        res.json({
            message: "Report updated successfully!",
            item: updatedItem
        });

    } catch (error) {
        console.log("Update Error:", error);

        res.status(500).json({
            message: "Failed to update report"
        });
    }
});

// Connect MongoDB and start server
async function startServer() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("Connected Database:", mongoose.connection.name);
        console.log("MongoDB Connected");

        const PORT = process.env.PORT || 3000;
        
// Submit Claim API
app.post("/claims", authenticateToken, async (req, res) => {
    try {
        const { itemId, claimMessage } = req.body;
        const userId = req.user.userId;

        if (!itemId || !mongoose.Types.ObjectId.isValid(itemId)) {
            return res.status(400).json({
                message: "Invalid item ID"
            });
        }

        if (!claimMessage || !claimMessage.trim()) {
            return res.status(400).json({
                message: "Please enter your claim message"
            });
        }

        const item = await Item.findById(itemId);

        if (!item || item.approvalStatus !== "Approved") {
            return res.status(404).json({
                message: "Approved item not found"
            });
        }

        if (item.status === "Reunited") {
            return res.status(400).json({
                message: "This item has already been reunited"
            });
        }

        if (String(item.userId) === String(userId)) {
            return res.status(400).json({
                message: "You cannot claim your own report"
            });
        }

        const existingClaim = await Claim.findOne({
            itemId: itemId,
            claimantId: userId,
            status: "Pending"
        });

        if (existingClaim) {
            return res.status(400).json({
                message: "You have already submitted a claim"
            });
        }

        const newClaim = new Claim({
            itemId: itemId,
            claimantId: userId,
            claimMessage: claimMessage.trim()
        });

        await newClaim.save();

        res.status(201).json({
            message: "Claim submitted successfully",
            claim: newClaim
        });

    } catch (error) {
        console.log("Claim Error:", error);

        res.status(500).json({
            message: "Failed to submit claim"
        });
    }
});

app.get("/my-claims", authenticateToken, async (req, res) => {
    try {
        const userId = req.user.userId;

        const claims = await Claim.find({
            claimantId: userId
        })
        .populate("itemId", "itemName itemType category location imagePath")
        .sort({ createdAt: -1 });

        res.json({
            message: "My Claims fetched successfully",
            claims: claims
        });

    } catch (error) {
        console.log("My Claims Error:", error);

        res.status(500).json({
            message: "Failed to fetch claims"
        });
    }
});


        app.listen(PORT, () => {
            console.log(`Server running at http://localhost:${PORT}`);
        });

    } catch (error) {
        console.log("MongoDB Connection Error:", error.message);
    }
}
module.exports= app;
startServer();
