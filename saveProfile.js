const { supabase } = require("./supabase");

async function saveProfile(samvidhaId, profile) {

    try {

        const record = {

            samvidha_id: samvidhaId,

            roll_number: profile.rollNumber,

            abc_id: profile.abcId,

            jntuh_aebas: profile.jntuhAebas,

            name: profile.name,

            aadhaar_number: profile.aadhaarNumber,

            branch: profile.branch,

            year_sem: profile.yearSem,

            section: profile.section,

            gender: profile.gender,

            father_name: profile.fatherName,

            mother_name: profile.motherName,

            father_occupation_type: profile.fatherOccupationType,

            father_occupation: profile.fatherOccupation,

            date_of_birth: profile.dateOfBirth,

            date_of_joining: profile.dateOfJoining,

            regulation: profile.regulation,

            status: profile.status

        };

        const { error } = await supabase
            .from("student_profiles")
            .upsert(record, {
                onConflict: "samvidha_id"
            });

        if (error) {

            throw error;

        }

        return {

            success: true,

            message: "Profile saved successfully."

        };

    } catch (error) {

        console.error("saveProfile Error:", error);

        return {

            success: false,

            message: error.message

        };

    }

}

module.exports = {

    saveProfile

};