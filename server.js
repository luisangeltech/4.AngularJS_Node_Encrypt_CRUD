'use strict';

const path = require('node:path');
const express = require('express');
const helmet = require('helmet');
const morgan = require('morgan');

const app = express();
const appDirectory = path.join(__dirname, 'app');
const angularDirectory = path.dirname(require.resolve('@brickhouse-tech/angular-lts'));
const bootstrapCssDirectory = path.join(
  path.dirname(require.resolve('bootstrap/package.json')),
  'dist',
  'css'
);

app.disable('x-powered-by');
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      baseUri: ["'self'"],
      connectSrc: ["'self'"],
      fontSrc: ["'self'", 'data:'],
      formAction: ["'self'"],
      frameAncestors: ["'none'"],
      imgSrc: ["'self'", 'data:'],
      objectSrc: ["'none'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"]
    }
  }
}));
app.use(morgan('dev'));

app.use('/vendor/angular', express.static(angularDirectory, {
  dotfiles: 'ignore',
  fallthrough: false,
  index: false
}));
app.use('/vendor/bootstrap', express.static(bootstrapCssDirectory, {
  dotfiles: 'ignore',
  fallthrough: false,
  index: false
}));
app.use(express.static(appDirectory, {
  dotfiles: 'ignore',
  index: 'index.html'
}));

if (require.main === module) {
  const port = Number.parseInt(process.env.PORT || '3000', 10);
  const host = process.env.HOST || '127.0.0.1';

  app.listen(port, host, () => {
    console.log(`Contact CRUD running at http://${host}:${port}`);
  });
}

module.exports = app;
