import dotenv from 'dotenv';
import { GoogleGenerativeAI } from '@google/generative-ai';

dotenv.config();

const key = process.env.GEMINI_API_KEY;

import fs from 'fs';
import path from 'path';

const logFile = path.resolve('debug_output.txt');
const log = (msg: string) => {
    console.log(msg);
    fs.appendFileSync(logFile, msg + '\n');
};

if (fs.existsSync(logFile)) fs.unlinkSync(logFile); // Clear previous log


log(`Starting debug script...`);

if (!key) {
    log("Error: GEMINI_API_KEY is missing from .env");
    process.exit(1);
}


log(`Key found: ${key.slice(0, 10)}...`);
log(`Key length: ${key.length}`);
log(`Character codes: ${key.split('').map(c => c.charCodeAt(0)).join(', ')}`);

const genAI = new GoogleGenerativeAI(key);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

async function testKey() {
    try {
        log("Testing API key with a simple generation...");
        const result = await model.generateContent("Hello!");
        log(`Success! Response: ${result.response.text()}`);
    } catch (error: any) {
        log("API Call Failed:");
        log(error.toString());
        if (error.response) {
            log(`Response details: ${JSON.stringify(error.response, null, 2)}`);
        }
        if (error.message) {
            log(`Error Message: ${error.message}`);
        }
    }
}

testKey();
