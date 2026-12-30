require("dotenv").config();
const app = require('./src/App');
const { PORT } = require('./src/constants');

app.listen(PORT, () => console.log(`app listening on ${PORT}`));