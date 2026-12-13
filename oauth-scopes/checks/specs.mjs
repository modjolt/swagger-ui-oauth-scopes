// The fixed test API used by scopes.mjs, as OpenAPI 3.0 and as Swagger 2.0.
// One OAuth2 scheme with scopes and one apiKey scheme. Operations:
//   POST   /pets           petstore_auth: write:pets, read:pets        (two scopes)
//   GET    /pets/{petId}   petstore_auth: read:pets                    (a different scope)
//   DELETE /pets/{petId}   petstore_auth: admin:pets AND api_key       (two schemes together)
//   PUT    /pets/{petId}   petstore_auth: write:pets OR api_key        (two alternatives)
//   GET    /health         no security
//   GET    /inventory      api_key only
const scopes = {
  "read:pets": "read your pets",
  "write:pets": "modify pets in your account",
  "admin:pets": "delete pets",
};
const ops = (resp) => ({
  "/pets": {
    post: { tags: ["pet"], summary: "Add a pet", operationId: "addPet", responses: resp, security: [{ petstore_auth: ["write:pets", "read:pets"] }] },
  },
  "/pets/{petId}": {
    get: { tags: ["pet"], summary: "Find a pet", operationId: "getPet", responses: resp, security: [{ petstore_auth: ["read:pets"] }] },
    put: { tags: ["pet"], summary: "Update a pet", operationId: "updatePet", responses: resp, security: [{ petstore_auth: ["write:pets"] }, { api_key: [] }] },
    delete: { tags: ["pet"], summary: "Delete a pet", operationId: "deletePet", responses: resp, security: [{ petstore_auth: ["admin:pets"], api_key: [] }] },
  },
  "/health": {
    get: { tags: ["store"], summary: "Service health", operationId: "health", responses: resp },
  },
  "/inventory": {
    get: { tags: ["store"], summary: "Inventory counts", operationId: "inventory", responses: resp, security: [{ api_key: [] }] },
  },
});
const idParam = (oas3) => oas3
  ? { name: "petId", in: "path", required: true, schema: { type: "integer" } }
  : { name: "petId", in: "path", required: true, type: "integer" };
const withParams = (paths, oas3) => {
  for (const m of ["get", "put", "delete"]) paths["/pets/{petId}"][m].parameters = [idParam(oas3)];
  return paths;
};

export const oas3 = {
  openapi: "3.0.3",
  info: { title: "Scopes test API", version: "1.0.0" },
  servers: [{ url: "http://127.0.0.1:9/api" }],
  paths: withParams(ops({ 200: { description: "OK" } }), true),
  components: {
    securitySchemes: {
      petstore_auth: { type: "oauth2", flows: { implicit: { authorizationUrl: "http://127.0.0.1:9/oauth/authorize", scopes } } },
      api_key: { type: "apiKey", name: "api_key", in: "header" },
    },
  },
};

export const swagger2 = {
  swagger: "2.0",
  info: { title: "Scopes test API", version: "1.0.0" },
  host: "127.0.0.1:9",
  basePath: "/api",
  schemes: ["http"],
  paths: withParams(ops({ 200: { description: "OK" } }), false),
  securityDefinitions: {
    petstore_auth: { type: "oauth2", flow: "implicit", authorizationUrl: "http://127.0.0.1:9/oauth/authorize", scopes },
    api_key: { type: "apiKey", name: "api_key", in: "header" },
  },
};

// What each secured OAuth2 operation must show next to its padlock (visible text, in order).
export const expected = {
  "POST /pets": "petstore_auth: write:pets read:pets",
  "GET /pets/{petId}": "petstore_auth: read:pets",
  "DELETE /pets/{petId}": "petstore_auth: admin:pets",
  "PUT /pets/{petId}": "petstore_auth: write:pets or api_key",
};
// Must render exactly as stock (DOM-identical).
export const unchanged = ["GET /health", "GET /inventory"];
