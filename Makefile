# ARA 917
.PHONY: build test demo grafico serve assets check clean

build:
	./bin/ara917 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara917 demo

grafico:
	./bin/ara917 grafico > assets/grafico.svg

serve:
	./bin/ara917 serve

assets:
	python3 tools/make_assets.py

check: test
	./bin/ara917 grafico > /tmp/ara917-grafico-check.svg
	diff assets/grafico.svg /tmp/ara917-grafico-check.svg
	./bin/ara917 demo > /dev/null

clean:
	rm -rf node_modules dist
