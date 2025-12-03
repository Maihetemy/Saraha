import express from "express";
import startApp from "./bootstrap.js";
import 'dotenv/config'


const app = express()



startApp(app, express);