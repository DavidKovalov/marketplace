const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/cars", require("./routes/cars"));
app.use("/api/users", require("./routes/users"));
app.use("/api/messages", require("./routes/messages"));
app.use("/api/reviews", require("./routes/reviews"));
app.use("/api/images", require("./routes/images"));

// Роздаємо папку upload по двох шляхах (для сумісності)
app.use("/upload", express.static("upload"));
app.use("/uploads", express.static("upload"));

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
