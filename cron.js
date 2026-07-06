const cron = require("node-cron");

const syncAllStudents = require("./syncAllStudents");

// Every 6 Hours
// Runs at:
// 12:00 AM
// 06:00 AM
// 12:00 PM
// 06:00 PM

cron.schedule("0 */6 * * *", async () => {

    console.log("========================================");
    console.log("⏰ CRON JOB STARTED");
    console.log("Time :", new Date().toLocaleString());
    console.log("========================================");

    try {

        await syncAllStudents();

        console.log("========================================");
        console.log("✅ CRON JOB COMPLETED");
        console.log("========================================");

    } catch (error) {

        console.error("❌ CRON JOB FAILED");

        console.error(error);

    }

});

// Run once when server starts (Optional but Recommended)
(async () => {

    console.log("🚀 Initial Background Sync Started...");

    try {

        await syncAllStudents();

        console.log("✅ Initial Background Sync Completed");

    } catch (error) {

        console.error(error);

    }

})();

console.log("🕒 Background Scheduler Started (Every 6 Hours)");