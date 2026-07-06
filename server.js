require("dotenv").config();

const express = require("express");
const cors = require("cors");

const { supabase } = require("./supabase");

const { loginToSamvidha } = require("./playwright");
const { getProfile } = require("./profile");
const { getCGPA } = require("./cgpa");
const { syncStudent } = require("./syncStudent");



const {
    initBrowser,
    closeBrowser
} = require("./browser");

// ===============================
// START CRON JOB
// ===============================
require("./cron");

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;

// ===============================
// Initialize Browser
// ===============================

(async () => {

    try {

        await initBrowser();

        console.log("✅ Playwright Browser Initialized");

    } catch (error) {

        console.error("❌ Failed to initialize browser:", error);

    }

})();

// ===============================
// Home Route
// ===============================

app.get("/", (req, res) => {

    res.json({

        success: true,
        message: "Samvidha Login API is Running 🚀"

    });

});

// ===============================
// Test Database
// ===============================

app.get("/test-db", async (req, res) => {

    try {

        const { data, error } = await supabase
            .from("student_profiles")
            .select("*")
            .limit(1);

        if (error) {

            return res.status(500).json(error);

        }

        return res.json({

            success: true,
            data

        });

    } catch (error) {

        return res.status(500).json({

            success: false,
            message: error.message

        });

    }

});

// ===============================
// Login API
// ===============================

app.post("/login", async (req, res) => {

    try {

        const { samvidhaId, password } = req.body;

        if (!samvidhaId || !password) {

            return res.status(400).json({

                success: false,
                message: "Samvidha ID and Password are required."

            });

        }

        console.log("==================================");
        console.log("LOGIN REQUEST");
        console.log("Samvidha ID :", samvidhaId);
        console.log("==================================");

        const result = await loginToSamvidha(
            samvidhaId,
            password
        );

        return res.json(result);

    } catch (error) {

        console.error(error);

        return res.status(500).json({

            success: false,
            message: error.message

        });

    }

});

// ===============================
// Profile API
// ===============================

app.post("/profile", async (req, res) => {

    try {

        const { samvidhaId, password } = req.body;

        if (!samvidhaId || !password) {

            return res.status(400).json({

                success: false,
                message: "Samvidha ID and Password are required."

            });

        }

        console.log("==================================");
        console.log("PROFILE REQUEST");
        console.log("Samvidha ID :", samvidhaId);
        console.log("==================================");

        const result = await getProfile(
            samvidhaId,
            password
        );

        return res.json(result);

    } catch (error) {

        console.error(error);

        return res.status(500).json({

            success: false,
            message: error.message

        });

    }

});

// ===============================
// CGPA API
// ===============================

app.post("/cgpa", async (req, res) => {

    try {

        const { samvidhaId, password } = req.body;

        if (!samvidhaId || !password) {

            return res.status(400).json({

                success: false,
                message: "Samvidha ID and Password are required."

            });

        }

        console.log("==================================");
        console.log("CGPA REQUEST");
        console.log("Samvidha ID :", samvidhaId);
        console.log("==================================");

        const result = await getCGPA(
            samvidhaId,
            password
        );

        return res.json(result);

    } catch (error) {

        console.error(error);

        return res.status(500).json({

            success: false,
            message: error.message

        });

    }

});


// ===============================
// Sync Student API
// ===============================

app.post("/sync-student", async (req, res) => {

    try {

        const { samvidhaId, password } = req.body;

        if (!samvidhaId || !password) {

            return res.status(400).json({

                success: false,
                message: "Samvidha ID and Password are required."

            });

        }

        console.log("==================================");
        console.log("SYNC STUDENT REQUEST");
        console.log("Samvidha ID :", samvidhaId);
        console.log("==================================");

        const result = await syncStudent(
            samvidhaId,
            password
        );

        return res.json(result);

    } catch (error) {

        console.error(error);

        return res.status(500).json({

            success: false,
            message: error.message

        });

    }

});

// ===============================
// Start Server
// ===============================

const server = app.listen(PORT, () => {

    console.log("========================================");
    console.log(`🚀 Server running on Port ${PORT}`);
    console.log("========================================");

});

// ===============================
// Graceful Shutdown
// ===============================

async function shutdown() {

    console.log("\n🛑 Shutting down server...");

    try {

        await closeBrowser();

    } catch (error) {

        console.error(error);

    }

    server.close(() => {

        console.log("✅ Server Closed");

        process.exit(0);

    });

}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);