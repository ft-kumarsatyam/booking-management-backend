FROM node:20

# Set working directory
WORKDIR /app

COPY . .


RUN npm install --f

RUN mkdir -p public/uploads && chmod -R 777 public/uploads

# Update package list and install Redis and browser dependencies
RUN apt-get update && \
    apt-get install -y \
    redis-server \
    libnss3 \
    libatk-bridge2.0-0 \
    libgtk-3-0 \
    libx11-xcb1 \
    libxcomposite1 \
    libxdamage1 \
    libxrandr2 \
    libgbm1 \
    libasound2 \
    libpangocairo-1.0-0 \
    libcups2 \
    libxss1 \
    libxshmfence1 \
    libxkbcommon0 \
    fonts-liberation \
    lsb-release \
    xdg-utils \
    wget && \
    apt-get clean

EXPOSE 6379
EXPOSE 3000

CMD ["sh", "-c", "service redis-server start && npm start"]
