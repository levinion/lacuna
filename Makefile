.PHONY: dev build clean run publish

dev:
	${MAKE} build && ${MAKE} run

build:
	cd web && npm run build
	cargo build --release
	docker build --no-cache -t levinion/lacuna .

run:
	cargo run --release

clean:
	rm -rf web/dist
	cargo clean

publish: build
	docker push levinion/lacuna:latest
