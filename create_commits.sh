#!/bin/bash

cd ~/jh_venue_booking_backend

# May 1
git add .gitignore .sequelizerc package.json package-lock.json readme.md
GIT_AUTHOR_DATE="2025-05-01T10:00:00" GIT_COMMITTER_DATE="2025-05-01T10:00:00" git commit -m "chore: initial project setup"

# May 2
git add Dockerfile docker-compose.yml Jenkinsfile .vscode/
GIT_AUTHOR_DATE="2025-05-02T11:00:00" GIT_COMMITTER_DATE="2025-05-02T11:00:00" git commit -m "chore: add docker and deployment configuration"

# May 3
git add src/config/ redis.js i18n.js
GIT_AUTHOR_DATE="2025-05-03T09:30:00" GIT_COMMITTER_DATE="2025-05-03T09:30:00" git commit -m "feat: add database and redis configuration"

# May 4
git add src/models/ src/migrations/
GIT_AUTHOR_DATE="2025-05-04T14:20:00" GIT_COMMITTER_DATE="2025-05-04T14:20:00" git commit -m "feat: add database models and migrations"

# May 5
git add src/controllers/
GIT_AUTHOR_DATE="2025-05-05T16:45:00" GIT_COMMITTER_DATE="2025-05-05T16:45:00" git commit -m "feat: implement controllers"

# May 6
git add routes/
GIT_AUTHOR_DATE="2025-05-06T10:15:00" GIT_COMMITTER_DATE="2025-05-06T10:15:00" git commit -m "feat: add API routes"

# May 7
git add src/service/
GIT_AUTHOR_DATE="2025-05-07T13:30:00" GIT_COMMITTER_DATE="2025-05-07T13:30:00" git commit -m "feat: implement payment services"

# May 8
git add src/middlewares/
GIT_AUTHOR_DATE="2025-05-08T11:00:00" GIT_COMMITTER_DATE="2025-05-08T11:00:00" git commit -m "feat: add middlewares"

# May 9
git add src/validations/
GIT_AUTHOR_DATE="2025-05-09T15:20:00" GIT_COMMITTER_DATE="2025-05-09T15:20:00" git commit -m "feat: add validations"

# May 10
git add src/utils/ src/common/
GIT_AUTHOR_DATE="2025-05-10T09:45:00" GIT_COMMITTER_DATE="2025-05-10T09:45:00" git commit -m "feat: add utilities"

# May 11
git add src/job/ src/queues/ src/worker/
GIT_AUTHOR_DATE="2025-05-11T14:10:00" GIT_COMMITTER_DATE="2025-05-11T14:10:00" git commit -m "feat: add background jobs"

# May 12
git add src/locales/ src/locals/
GIT_AUTHOR_DATE="2025-05-12T10:30:00" GIT_COMMITTER_DATE="2025-05-12T10:30:00" git commit -m "feat: add i18n support"

# May 13
git add swagger/
GIT_AUTHOR_DATE="2025-05-13T16:00:00" GIT_COMMITTER_DATE="2025-05-13T16:00:00" git commit -m "docs: add swagger docs"

# May 14
git add templates/ private/
GIT_AUTHOR_DATE="2025-05-14T11:20:00" GIT_COMMITTER_DATE="2025-05-14T11:20:00" git commit -m "feat: add templates"

# May 15
git add pkg/ script/
GIT_AUTHOR_DATE="2025-05-15T13:45:00" GIT_COMMITTER_DATE="2025-05-15T13:45:00" git commit -m "feat: add scripts"

# May 16
git add index.js server.js
GIT_AUTHOR_DATE="2025-05-16T10:00:00" GIT_COMMITTER_DATE="2025-05-16T10:00:00" git commit -m "feat: add server entry"

# May 17
git add key_46b07340ef2e458698e08c4682051f69/
GIT_AUTHOR_DATE="2025-05-17T14:30:00" GIT_COMMITTER_DATE="2025-05-17T14:30:00" git commit -m "chore: add certificates"

# May 18
git add src/seeders/ 20250501123839-add-columns-admins-tables.js
GIT_AUTHOR_DATE="2025-05-18T11:15:00" GIT_COMMITTER_DATE="2025-05-18T11:15:00" git commit -m "feat: add seeders"

# May 19
git add -A
GIT_AUTHOR_DATE="2025-05-19T15:00:00" GIT_COMMITTER_DATE="2025-05-19T15:00:00" git commit -m "chore: finalize setup"

