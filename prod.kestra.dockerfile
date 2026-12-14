# syntax=docker/dockerfile:1
#
# Kestra with only the plugins and flows the search sync needs (the stock image
# bundles every plugin and is ~5 GB).
FROM kestra/kestra:v2.0.15-no-plugins

RUN /app/kestra plugins install \
	io.kestra.plugin:plugin-meilisearch:2.0.4 \
	io.kestra.plugin:plugin-jdbc-postgres:4.1.0 \
	io.kestra.plugin:plugin-transform-json:1.9.0

# A fresh volume inherits this ownership; Kestra does not run as root.
RUN mkdir -p /app/storage

COPY --chmod=755 kestra/entrypoint.sh /app/entrypoint.sh
COPY kestra/flows /app/flows

ENTRYPOINT ["/app/entrypoint.sh"]
CMD ["server", "standalone", "--no-tutorials", "--flow-path=/app/flows"]
