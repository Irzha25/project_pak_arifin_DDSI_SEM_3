import { PORT } from './config/env.js';
import app from './app.js';

app.listen(PORT, () => {
  console.log(`SetorKu API berjalan di http://localhost:${PORT}/api/v1`);
});
