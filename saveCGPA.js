const { supabase } = require("./supabase");

async function saveCGPA(samvidhaId, semesters) {

    try {

        if (!Array.isArray(semesters) || semesters.length === 0) {

            return {
                success: false,
                message: "No CGPA data found."
            };

        }

        console.log("========================================");
        console.log("Saving CGPA :", samvidhaId);
        console.log("========================================");

        // ===================================
        // Summary Records
        // ===================================

        const summaryRecords = semesters.map((semester) => ({

            samvidha_id: samvidhaId,

            semester: semester.semester,

            sgpa: semester.sgpa,

            cgpa: semester.cgpa,

            total_credits: semester.totalCredits

        }));

        console.log("Summary Records :", summaryRecords.length);

        const { error: summaryError } = await supabase
            .from("credit_register_summary")
            .upsert(summaryRecords, {
                onConflict: "samvidha_id,semester"
            });

        if (summaryError) {

            throw summaryError;

        }

        console.log("✅ Summary Saved");

        // ===================================
        // Subject Records
        // ===================================

        const subjectRecords = [];

        for (const semester of semesters) {

            for (const subject of semester.subjects) {

                if (!subject.courseCode) {
                    continue;
                }

                subjectRecords.push({

                    samvidha_id: samvidhaId,

                    semester: semester.semester,

                    course_code: subject.courseCode,

                    course_name: subject.courseName,

                    grade: subject.grade,

                    grade_point: subject.gradePoint,

                    status: subject.status,

                    credits: subject.credits,

                    attendance: subject.attendance

                });

            }

        }

        console.log("Subjects Found :", subjectRecords.length);

        // Uncomment only for debugging
        // console.log(JSON.stringify(subjectRecords, null, 2));

        if (subjectRecords.length > 0) {

            const { error: subjectError } = await supabase
                .from("credit_register_subjects")
                .upsert(subjectRecords, {
                    onConflict: "samvidha_id,semester,course_code"
                });

            if (subjectError) {

                throw subjectError;

            }

            console.log("✅ Subjects Saved");

        } else {

            console.log("⚠️ No Subjects Found");

        }

        console.log("========================================");

        return {

            success: true,

            message: "CGPA saved successfully.",

            summaryInserted: summaryRecords.length,

            subjectsInserted: subjectRecords.length

        };

    } catch (error) {

        console.error("saveCGPA Error:", error);

        return {

            success: false,

            message: error.message

        };

    }

}

module.exports = {

    saveCGPA

};