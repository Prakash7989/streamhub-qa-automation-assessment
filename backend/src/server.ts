import "dotenv/config";
import { createApp } from "./app.ts";
const port = Number(process.env.API_PORT ?? 3000);
createApp().listen(port, () => console.log(`Streamhub catalog API listening on ${port}`));
