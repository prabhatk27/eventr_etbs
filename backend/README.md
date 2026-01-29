##
Routes → Routing
Controllers → Business logic
Utils → Reusable helpers
Models → DB schema
Config → DB / env


backend/
├── src/
│   ├── config/
│   │   └── db.js
│   │
│   ├── models/
│   │   └── User.model.js
│   │
│   ├── routes/
│   │   └── auth.routes.js
│   │
│   ├── controllers/
│   │   └── auth.controller.js
│   │
│   ├── middlewares/
│   │   └── auth.middleware.js
│   │
│   ├── utils/
│   │   ├── hash.js
│   │   └── jwt.js
│   │
│   └── app.js
│
├── index.js
├── .env
└── package.json
