# Vmeeting Monitor

## Before run

### Dependencies

- Docker
- Docker Compose
- [Web] React

### docker-compose 설정

1. acme 이메일 설정 => youremail 부분
2. production 시에 CA server, 각 Container의 dockerfile 경로, CHOKIDAR_USEPOLLING 변경

### .env 설정

1. DOMAIN_NAME 설정 => HTTPS가 있어야 Vmeeting 서버와 연결이 가능하기 때문에 실제로 사용이 가능한 DOMAIN_NAME이 필요하다.
2. Target Vmeeting 서비스 재확인

### PORT 차단 여부 확인

- 80
- 443
- 8080 (Option)

## RUN

```bash
$ docker-compose up --build -d
```

or

```bash
$ make dev-up
```