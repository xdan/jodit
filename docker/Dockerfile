FROM node:22-bookworm

# Chromium for the Karma tests (chrome_headless)
RUN apt-get update \
  && DEBIAN_FRONTEND=noninteractive apt-get install -y --no-install-recommends \
    chromium \
    make \
  && rm -rf /var/lib/apt/lists/*

# Chromium cannot use its sandbox inside an unprivileged container
RUN printf '#!/bin/sh\nexec /usr/bin/chromium --no-sandbox "$@"\n' > /usr/local/bin/chromium-no-sandbox \
  && chmod +x /usr/local/bin/chromium-no-sandbox
ENV CHROME_BIN=/usr/local/bin/chromium-no-sandbox

# The "node" user of the base image (uid 1000) becomes "jodit"
RUN usermod --login jodit --home /home/jodit --move-home node \
  && groupmod --new-name jodit node

WORKDIR /app
