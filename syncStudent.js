const { getProfile } = require("./profile");
const { saveProfile } = require("./saveProfile");

const { getCGPA } = require("./cgpa");
const { saveCGPA } = require("./saveCGPA");

async function syncStudent(samvidhaId, password) {

    try {

        console.log("========================================");
        console.log("🚀 Starting Initial Student Sync");
        console.log("Student :", samvidhaId);
        console.log("========================================");

        // ====================================
        // PROFILE
        // ====================================

        console.log("📄 Fetching Profile...");

        const profileResult = await getProfile(
            samvidhaId,
            password
        );

        if (!profileResult.success) {

            return {
                success: false,
                message: profileResult.message
            };

        }

        console.log("💾 Saving Profile...");

       const profileSave = await saveProfile(
    samvidhaId,
    profileResult.profile
);

        if (!profileSave.success) {

            return {
                success: false,
                message: profileSave.message
            };

        }

        console.log("✅ Profile Saved");

        // ====================================
        // CGPA
        // ====================================

        console.log("🎓 Fetching CGPA...");

        const cgpaResult = await getCGPA(
            samvidhaId,
            password
        );

        if (!cgpaResult.success) {

            return {
                success: false,
                message: cgpaResult.message
            };

        }

        console.log("💾 Saving CGPA...");

        const cgpaSave = await saveCGPA(
            samvidhaId,
            cgpaResult.semesters
        );

        if (!cgpaSave.success) {

            return {
                success: false,
                message: cgpaSave.message
            };

        }

        console.log("✅ CGPA Saved");

        console.log("========================================");
        console.log("🎉 Initial Student Sync Completed");
        console.log("========================================");

        return {

            success: true,

            message: "Student synced successfully."

        };

    } catch (error) {

        console.error("syncStudent Error:", error);

        return {

            success: false,

            message: error.message

        };

    }

}

module.exports = {

    syncStudent

};