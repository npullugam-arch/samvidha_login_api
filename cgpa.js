const fs = require("fs");
const path = require("path");

const { getPage, closePage } = require("./browser");

const SESSION_FOLDER = path.join(__dirname, "sessions");

async function getCGPA(samvidhaId, password) {

    let context;

    try {

        const browserData = await getPage(samvidhaId);

        context = browserData.context;
        const page = browserData.page;

        // Open Credit Register directly
        await page.goto(
            "https://samvidha.iare.ac.in/home?action=credit_register",
            {
                waitUntil: "domcontentloaded",
                timeout: 30000
            }
        );

        // Session expired -> Login again
        if (!page.url().includes("/home")) {

            console.log("🔐 Session Expired. Logging in...");

            await page.goto(
                "https://samvidha.iare.ac.in/",
                {
                    waitUntil: "domcontentloaded",
                    timeout: 30000
                }
            );

            await page.fill("#txt_uname", samvidhaId);
            await page.fill("#txt_pwd", password);

            await Promise.all([
                page.waitForNavigation({
                    waitUntil: "domcontentloaded",
                    timeout: 15000
                }),
                page.click("#but_submit")
            ]);

            if (!page.url().includes("/home")) {

                return {
                    success: false,
                    message: "Invalid Samvidha ID or Password"
                };

            }

            if (!fs.existsSync(SESSION_FOLDER)) {

                fs.mkdirSync(SESSION_FOLDER);

            }

            await context.storageState({
                path: path.join(
                    SESSION_FOLDER,
                    `${samvidhaId}.json`
                )
            });

            console.log("💾 New Session Saved.");

            await page.goto(
                "https://samvidha.iare.ac.in/home?action=credit_register",
                {
                    waitUntil: "domcontentloaded",
                    timeout: 30000
                }
            );

        } else {

            console.log("✅ Existing Session Used.");

        }

        // Wait for the credit register table
        await page.waitForSelector("table.table-bordered");



    const semesterMap = {
    "I SEMESTER": 1,
    "II SEMESTER": 2,
    "III SEMESTER": 3,
    "IV SEMESTER": 4,
    "V SEMESTER": 5,
    "VI SEMESTER": 6,
    "VII SEMESTER": 7,
    "VIII SEMESTER": 8
};

       const semesters = await page.evaluate(() => {

    const result = [];

    const rows = Array.from(
        document.querySelectorAll("table.table-bordered tr")
    );

    let currentSemester = null;

    for (const row of rows) {

        const cells = row.querySelectorAll("th,td");

        if (!cells.length) continue;

        const text = row.innerText.trim();

        // ---------------- Semester Header ----------------
        if (
            /SEMESTER/i.test(text) &&
            !text.includes("Semester Grade Point Average") &&
            !text.includes("Cumulative Grade Point Average")
        ) {

           const semesterMap = {
    "I SEMESTER": 1,
    "II SEMESTER": 2,
    "III SEMESTER": 3,
    "IV SEMESTER": 4,
    "V SEMESTER": 5,
    "VI SEMESTER": 6,
    "VII SEMESTER": 7,
    "VIII SEMESTER": 8
};

currentSemester = {

    semester: semesterMap[text.trim()] || null,

    semester_name: text.trim(),

    subjects: [],

    totalCredits: 0,

    sgpa: null,

    cgpa: null

};

            result.push(currentSemester);

            continue;

        }

        if (!currentSemester)
            continue;

        // ---------------- Subject Row ----------------

      const sno = cells[0]?.innerText.trim();
const courseCode = cells[1]?.innerText.trim();

if (
    /^\d+$/.test(sno) &&
    courseCode &&
    courseCode.length > 0
)

        {

           currentSemester.subjects.push({

    sno: Number(sno),

    courseCode: courseCode,

    courseName: cells[2]?.innerText.trim() || null,

    grade:
        cells[3]?.innerText.trim() === "-" ||
        !cells[3]?.innerText.trim()
            ? null
            : cells[3].innerText.trim(),

    gradePoint:
        cells[4]?.innerText.trim() === "-" ||
        !cells[4]?.innerText.trim()
            ? null
            : Number(cells[4].innerText.trim()),

    status:
        cells[5]?.innerText.trim() || null,

    credits:
        cells[6]?.innerText.trim() === "-" ||
        !cells[6]?.innerText.trim()
            ? null
            : Number(cells[6].innerText.trim()),

    attendance:
        cells[7]?.innerText.trim() === "-" ||
        !cells[7]?.innerText.trim()
            ? null
            : cells[7].innerText.trim()

});

            continue;

        }

        // ---------------- Total Credits ----------------

        if (text.startsWith("Total")) {

            const creditCell = cells[cells.length - 2];

            currentSemester.totalCredits =
                parseFloat(creditCell.innerText.trim()) || 0;

            continue;

        }

        // ---------------- SGPA ----------------

        if (text.includes("Semester Grade Point Average")) {

            const match = text.match(/SGPA\)\s*:\s*(.*)$/);

            if (match) {

                currentSemester.sgpa =
                    match[1].trim() === "-"
                        ? null
                        : parseFloat(match[1]);

            }

            continue;

        }

        // ---------------- CGPA ----------------

        if (text.includes("Cumulative Grade Point Average")) {

            const match = text.match(/CGPA\)\s*:\s*(.*)$/);

            if (match) {

                currentSemester.cgpa =
                    match[1].trim() === "-"
                        ? null
                        : parseFloat(match[1]);

            }

            continue;

        }

    }

    return result;

});

console.log(
    "Subjects Parsed:",
    semesters.reduce(
        (count, sem) => count + sem.subjects.length,
        0
    )
);

        return {

            success: true,

            samvidha_id: samvidhaId,

            semesters

        };

    } catch (error) {

        console.error("CGPA Error:", error);

        return {

            success: false,

            message: error.message

        };

    } finally {

        if (context) {

            await closePage(context);

        }

    }

}

module.exports = {

    getCGPA

};

