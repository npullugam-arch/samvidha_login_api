const { supabase } = require("./supabase");

const { getCGPA } = require("./cgpa");
const { saveCGPA } = require("./saveCGPA");

async function syncAllStudents() {

    console.log("========================================");
    console.log("🚀 Starting CGPA Background Sync");
    console.log("========================================");

    try {

        // Get all linked students
       const { data: users, error } = await supabase
    .from("users")
    .select("samvidha_id,encrypted_password")
    .eq("is_linked", true);

        if (error) {

            console.error("❌ Failed to fetch users:", error.message);

            return;

        }

        if (!users || users.length === 0) {

            console.log("⚠️ No linked students found.");

            return;

        }

        console.log(`👨‍🎓 Students Found : ${users.length}`);

        // Loop through every student
        for (const user of users) {

            const samvidhaId = user.samvidha_id;
            const password = user.encrypted_password;

            console.log("----------------------------------------");
            console.log(`🎓 Syncing : ${samvidhaId}`);
            console.log("----------------------------------------");

            try {

                // Scrape CGPA
                const cgpaResult = await getCGPA(
                    samvidhaId,
                    password
                );

                if (!cgpaResult.success) {

                    console.log(`❌ ${samvidhaId} : ${cgpaResult.message}`);

                    continue;

                }

                // Save into Supabase
                const saveResult = await saveCGPA(
                    samvidhaId,
                    cgpaResult.semesters
                );

                if (!saveResult.success) {

                    console.log(`❌ Save Failed : ${samvidhaId}`);

                    console.log(saveResult.message);

                    continue;

                }

                // Update last sync time
                await supabase
                    .from("users")
                    .update({

                        last_sync: new Date().toISOString()

                    })
                    .eq("samvidha_id", samvidhaId);

                console.log(`✅ ${samvidhaId} Synced Successfully`);

            } catch (err) {

                console.error(`❌ Error syncing ${samvidhaId}`);

                console.error(err.message);

            }

        }

        console.log("========================================");
        console.log("🎉 Background Sync Completed");
        console.log("========================================");

    } catch (error) {

        console.error("Background Sync Error");

        console.error(error);

    }

}

module.exports = syncAllStudents;