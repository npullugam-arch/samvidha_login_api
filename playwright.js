const fs = require("fs");
const path = require("path");

const { getBrowser, closePage } = require("./browser");

const SESSION_FOLDER = path.join(__dirname, "sessions");

async function loginToSamvidha(samvidhaId, password) {

    let context;

    try {

        // =====================================
        // ALWAYS CREATE A FRESH CONTEXT
        // (DO NOT USE SAVED SESSION)
        // =====================================

        const browser = await getBrowser();

        context = await browser.newContext();

        const page = await context.newPage();

        page.setDefaultTimeout(15000);

        const sessionFile = path.join(
            SESSION_FOLDER,
            `${samvidhaId}.json`
        );

        console.log("🔐 Performing Fresh Login...");

        await page.goto(
            "https://samvidha.iare.ac.in/",
            {
                waitUntil: "domcontentloaded",
                timeout: 15000
            }
        );

        // Wait for login form
        await page.waitForSelector("#txt_uname", {
            timeout: 5000
        });

        await page.fill("#txt_uname", samvidhaId);
        await page.fill("#txt_pwd", password);

        // Click Login
        await page.click("#but_submit");

        // Wait only until dashboard URL appears
        await page.waitForURL("**/home**", {
            timeout: 8000
        }).catch(() => {});

        const currentUrl = page.url();

        // Invalid login
        if (!currentUrl.includes("/home")) {

            return {
                success: false,
                message: "Invalid Samvidha ID or Password"
            };

        }

        // =====================================
        // SAVE SESSION
        // =====================================

        if (!fs.existsSync(SESSION_FOLDER)) {

            fs.mkdirSync(SESSION_FOLDER);

        }

        await context.storageState({
            path: sessionFile
        });

        console.log("💾 Session Saved.");

        return {

            success: true,

            message: "Login Successful",

            currentUrl,

            pageTitle: await page.title(),

            studentName: await page.locator("body").textContent()

        };

    } catch (error) {

        console.error("Playwright Error:", error);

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

    loginToSamvidha

};