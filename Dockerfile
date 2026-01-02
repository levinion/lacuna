FROM archlinux:latest

RUN mkdir -p /root/.config/lacuna
COPY assets/config.yaml /root/.config/lacuna

COPY target/release/lacuna /usr/local/bin
RUN chmod +x /usr/local/bin/lacuna

EXPOSE 8000

CMD ["lacuna"]
