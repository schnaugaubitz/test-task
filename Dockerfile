FROM node:alpine

COPY . .

RUN cp .env.example .env

RUN npm install

RUN npm run build

CMD ["npm", "run", "start:prod"]
