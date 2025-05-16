
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
dotenv.config();
import sequelize from './src/config/database.js';
import authRoutes from './routes/authRoutes.js';
import { setupSwagger } from "./swagger/index.js";
import logger from 'morgan';
import helmet from 'helmet';
import fs from 'fs';
import i18next from './i18n.js';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import error from './src/utils/error.js';
import { exec } from 'child_process';
import util from 'util';
import os from 'os';
import { BullMQAdapter } from "@bull-board/api/bullMQAdapter"


import './pkg/qr_gen/generate_qr.js'
import { ExpressAdapter } from '@bull-board/express';
import { createBullBoard } from '@bull-board/api';
import { bookingQueue } from './src/queues/bookingExpirationQueue.js';



const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

app.use(
  cors({
    origin: "*",
    methods: "GET,POST,PATCH,DELETE,PUT,OPTIONS",
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  })
);
app.options('*', cors()); // Enable pre-flight requests for all routes
app.use(express.json());


// some middlewares for security concerns

app.use(helmet());
i18next.changeLanguage('en');
// console.log(i18next.t('errormsg')); // Hello

//----------logger middleware------------------
// const accessLogStream = fs.createWriteStream(path.join(__dirname, 'logs/requests.cjs'), { flags: 'a' });
// app.use(logger('combined', { stream: accessLogStream })); // Logs requests to a file
// app.use(logger('dev'));  // Logs requests to the console

// Logging setup
const logDir = path.join(__dirname, 'logs');
if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir); // create logs folder if it doesn't exist
}
const accessLogStream = fs.createWriteStream(
  path.join(logDir, 'requests.log'),
  { flags: 'a' }
);

const ordersLogStream = fs.createWriteStream(
  path.join(logDir, 'orders.log'),
  { flags: 'a' }
);

app.use(logger('combined', { stream: accessLogStream }));
app.use(logger('combined', { stream: ordersLogStream }));

app.all('*', (req, res, next) => {
    // res.cookie('XSRF-TOKEN', req.csrfToken(), cookieOptions);
    next();
});

/**
 * Title :- set static path
 * Description :- set static path
 * folder name :  public
 */
app.use('/uploads', express.static('public/uploads', {
  fallthrough: false,
  setHeaders: (res, path) => {
    res.set('Access-Control-Allow-Origin', '*');
  }
}));
app.use('/private', express.static('private', {
  fallthrough: false,
  setHeaders: (res, path) => {
    res.set('Access-Control-Allow-Origin', '*');
    
    res.set('Cross-Origin-Resource-Policy', 'cross-origin'); 
  }
}));

// Middleware
app.use(cors()); // Enable CORS for cross-origin requests
app.use(express.json());
// just checking
// Middleware to validate secret key

// API Endpoints
app.use('/logs', express.static('logs', {
  fallthrough: false,
  setHeaders: (res, path) => {
    res.set('Access-Control-Allow-Origin', '*');
  }
}));

const execAsync = util.promisify(exec);

// Route to list logs
app.get('/logs-list', async (req, res) => {
  const logsDir = path.join(__dirname, 'logs');
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const offset = (page - 1) * limit;
  const filter = req.query.filter || ''; // Example: "error" or "webhook"

  try {
    const platform = os.platform();
    let shellCommand;

    if (platform === 'win32') {
      // For Windows PowerShell with filtering
      shellCommand = `powershell -Command "Get-ChildItem -Path '${logsDir}' -Filter '*${filter}*.log' | Sort-Object LastWriteTime -Descending | Select-Object -Skip ${offset} -First ${limit} | ForEach-Object { $_.Name }"`;
    } else {
      // For Linux/macOS with grep filtering
      shellCommand = `ls -tp ${logsDir} | grep '.log$' | grep -v '.DS_Store' | grep '${filter}' | sed -n '${offset + 1},${offset + limit}p'`;
    }

    const { stdout } = await execAsync(shellCommand);
    const files = stdout.trim().split(/\r?\n/).filter(Boolean);

    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Log Files - Page ${page}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; }
            .log-link { display: block; margin: 10px 0; color: #0066cc; }
            .pagination { margin-top: 20px; }
          </style>
        </head>
        <body>
          <h2>Log Files (Page ${page}${filter ? ` | Filter: '${filter}'` : ''})</h2>
          <p>Use ?page=X&limit=Y&filter=keyword to control pagination and filtering. Example: ?page=1&limit=100&filter=error</p>
          ${files.length > 0
        ? files.map(file => `<a class="log-link" href="/logs/${file}" target="_blank">${file}</a>`).join('')
        : '<p>No log files found on this page.</p>'}
          <div class="pagination">
            ${page > 1 ? `<a href="/logs-list?page=${page - 1}&limit=${limit}&filter=${filter}">⬅ Prev</a>` : ''}
            ${files.length === limit ? ` | <a href="/logs-list?page=${page + 1}&limit=${limit}&filter=${filter}">Next ➡</a>` : ''}
          </div>
        </body>
      </html>
    `;

    res.send(html);
  } catch (err) {
    console.error('Shell error:', err);
    res.status(500).send('Error reading log files efficiently.');
  }
});
/*
 * Title :- view engine setup
 * Description :- view engine setup
 * folder name :  public
 */

app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');


/**
 * Title :- set static path
 * Description :- set static path
 * folder name :  all routing
 */

export const getHtmlContent = (paymentStatus, type = "html") => {
  const urlEndpoint =
    paymentStatus == "SUCCESS"
      ? "venue-booking-details"
      : "venue-list";

  const html = `
  <!DOCTYPE html>
  <html>
    <head>
      <title>Processing Payment</title>
      <!-- Redirect after 1 seconds -->
      <meta http-equiv="refresh" content="1;url=${process.env.PAYMENT_REDIRECTION_URL}/${urlEndpoint}" />
      <style>
        body { font-family: Arial, sans-serif; text-align: center; padding: 50px; }
        .processing { color: #007bff; font-size: 24px; }
        .details { margin-top: 20px; }
        .btn { display: inline-block; margin-top: 30px; padding: 10px 20px; background-color: #007bff; color: white; text-decoration: none; border-radius: 5px; }
        .btn:hover { background-color: #0056b3; }
      </style>
    </head>
    <body>
      <div class="processing">⏳ Processing Payment</div>
      <div class="details">
        <p>Your transaction is being processed.</p>
        <p>Please wait while we confirm the payment status.</p>
      </div>
      <a class="btn" href="${process.env.PAYMENT_REDIRECTION_URL}">Go to My Bookings</a>
      <p>You will be redirected shortly...</p>
    </body>
  </html>
  `;
  const data = type == "html" ? html : urlEndpoint;
  return data;
};

app.post("/process-payment", (req, res) => {
  const responseHtml = getHtmlContent("SUCCESS", "html");
  return res.send(responseHtml);
});

app.use('/api/auth', authRoutes);


/**
 * Title :- Sync Database connections
 * Description :- Sync Database connections
 * folder name :  all sequlize connections
 */


sequelize.sync()
    .then(() => console.log('Database Connected'))
    .catch(err => console.log(err));

/**
 *  Title :  current running port
 * 
 */

const serverAdapter = new ExpressAdapter();
serverAdapter.setBasePath("/admin/queues");

createBullBoard({
  queues: [
    new BullMQAdapter(bookingQueue),
  ],
  serverAdapter,
});

app.use("/admin/queues", serverAdapter.getRouter());

const PORT = process.env.PORT || 3500;
setupSwagger(app);
app.listen(PORT, () => {
  app.use(error)
  console.log(`Server is running on http://localhost:${PORT}`);
})