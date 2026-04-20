FROM alpine:3.19

ARG PB_VERSION=0.25.9

RUN apk add --no-cache \
    ca-certificates \
    unzip \
    wget

# Download PocketBase
RUN wget -q https://github.com/pocketbase/pocketbase/releases/download/v${PB_VERSION}/pocketbase_${PB_VERSION}_linux_amd64.zip -O /tmp/pb.zip \
    && unzip /tmp/pb.zip -d /app \
    && rm /tmp/pb.zip \
    && chmod +x /app/pocketbase

WORKDIR /app

EXPOSE 8090

ENTRYPOINT ["/app/pocketbase", "serve", "--http=0.0.0.0:8090"]
