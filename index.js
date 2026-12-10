import 'dotenv/config'
import express from "express";
import startApp from "./bootstrap.js";


const app = express()

startApp(app, express);

// Vercel runs the app by itself, so we only start the server on our machine (or on Render).
// Vercel sets process.env.VERCEL automatically
if (!process.env.VERCEL) {
    const port = process.env.PORT || 3000;
    app.listen(port, () => {
        console.log(`Server started on => http://localhost:${port}`);
    });
}

// Vercel needs the app exported
export default app;
