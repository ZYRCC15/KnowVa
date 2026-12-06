import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config()

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(helmet()); // helmet is a security middleware that helps you protect your app by setting various HTTP headers
app.use(cors());
app.use(morgan("dev")); // log the requests

app.get('/', (req, res) => {
    console.log(res.getHeaders());
    res.send('Hello World!');
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
    console.log(`Local:   http://localhost:${PORT}/`);
});