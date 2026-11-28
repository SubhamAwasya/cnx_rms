import { Router } from "express";
import {TelemetryGenerator} from "../controllers/dataGenerator.js";

const telemetryrouter = Router();

telemetryrouter.post("/telemetry/generate", TelemetryGenerator);

export {telemetryrouter}
