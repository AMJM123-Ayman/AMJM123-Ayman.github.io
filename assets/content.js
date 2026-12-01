// Content for the interactive pieces. Tokens are [cssClass, text]; '' = plain text.
// Classes: k keyword · t type · s string · f function · n variable · c comment

export const codeSamples = {
  cs: { status: 'C# 15 · ASP.NET Core', tokens: [
    ['c', '// Minimal API — results, auth, validation\n'],
    ['k', 'var '], ['', 'orders = app.'], ['f', 'MapGroup'], ['', '('], ['s', '"/api/orders"'], ['', ')\n'],
    ['', '    .'], ['f', 'RequireAuthorization'], ['', '();\n\n'],
    ['', 'orders.'], ['f', 'MapPost'], ['', '('], ['s', '"/"'], ['', ', '], ['k', 'async '], ['', '(\n'],
    ['', '    '], ['t', 'CreateOrder '], ['', 'cmd, '], ['t', 'IOrderService '], ['', 'svc) =>\n'],
    ['', '    '], ['k', 'await '], ['', 'svc.'], ['f', 'PlaceAsync'], ['', '(cmd) '], ['k', 'switch\n'],
    ['', '    {\n'],
    ['', '        '], ['t', 'Order '], ['', 'o      => '], ['t', 'Results'], ['', '.'], ['f', 'Created'], ['', '($'], ['s', '"/orders/{o.Id}"'], ['', ', o),\n'],
    ['', '        '], ['t', 'OutOfStock '], ['', 'e => '], ['t', 'Results'], ['', '.'], ['f', 'Conflict'], ['', '(e),\n'],
    ['', '        '], ['t', 'Invalid '], ['', 'v    => '], ['t', 'Results'], ['', '.'], ['f', 'ValidationProblem'], ['', '(v.Errors),\n'],
    ['', '    });\n'],
  ]},
  php: { status: 'PHP 8 · Laravel', tokens: [
    ['c', '// Laravel — form request validation + queued job\n'],
    ['k', 'class '], ['t', 'OrderController '], ['k', 'extends '], ['t', 'Controller\n'],
    ['', '{\n'],
    ['', '    '], ['k', 'public function '], ['f', 'store'], ['', '('], ['t', 'StoreOrderRequest '], ['n', '$request'], ['', ')\n'],
    ['', '    {\n'],
    ['', '        '], ['n', '$order '], ['', '= '], ['t', 'DB'], ['', '::'], ['f', 'transaction'], ['', '(\n'],
    ['', '            '], ['k', 'fn '], ['', '() => '], ['n', '$this'], ['', '->orders->'], ['f', 'place'], ['', '('], ['n', '$request'], ['', '->'], ['f', 'validated'], ['', '())\n'],
    ['', '        );\n\n'],
    ['', '        '], ['t', 'SendInvoice'], ['', '::'], ['f', 'dispatch'], ['', '('], ['n', '$order'], ['', ');\n\n'],
    ['', '        '], ['k', 'return new '], ['t', 'OrderResource'], ['', '('], ['n', '$order'], ['', ');\n'],
    ['', '    }\n'],
    ['', '}\n'],
  ]},
  ts: { status: 'TypeScript · NestJS', tokens: [
    ['c', '// NestJS — guarded controller with DTO validation\n'],
    ['', '@'], ['f', 'Controller'], ['', '('], ['s', "'orders'"], ['', ')\n'],
    ['', '@'], ['f', 'UseGuards'], ['', '('], ['t', 'JwtAuthGuard'], ['', ')\n'],
    ['k', 'export class '], ['t', 'OrdersController '], ['', '{\n'],
    ['', '  '], ['k', 'constructor'], ['', '('], ['k', 'private readonly '], ['', 'orders: '], ['t', 'OrdersService'], ['', ') {}\n\n'],
    ['', '  @'], ['f', 'Post'], ['', '()\n'],
    ['', '  '], ['k', 'async '], ['f', 'create'], ['', '(@'], ['f', 'Body'], ['', '() dto: '], ['t', 'CreateOrderDto'], ['', ') {\n'],
    ['', '    '], ['k', 'const '], ['', 'order = '], ['k', 'await this'], ['', '.orders.'], ['f', 'place'], ['', '(dto);\n'],
    ['', '    '], ['k', 'return '], ['', '{ id: order.id, status: order.status };\n'],
    ['', '  }\n'],
    ['', '}\n'],
  ]},
};

// One request — POST /orders — through six layers, per stack.
export const traceData = {
  net: { steps: [
    { label: 'Kestrel → routing', desc: 'Kestrel accepts the HTTPS request and the router matches it to the POST endpoint in the /api/orders group.', code: [
      ['k', 'POST '], ['s', '/api/orders'], ['', '  HTTP/2\n'], ['', 'Authorization: Bearer eyJhbGci…\n'], ['', 'Content-Type: application/json\n\n'], ['', '{ "productId": 42, "quantity": 2 }'] ] },
    { label: 'JWT bearer + policy', desc: 'Authentication middleware validates the JWT; the group’s authorization policy checks the user may place orders.', code: [
      ['', 'builder.Services.'], ['f', 'AddAuthentication'], ['', '().'], ['f', 'AddJwtBearer'], ['', '();\n'],
      ['', 'builder.Services.'], ['f', 'AddAuthorizationBuilder'], ['', '()\n'], ['', '    .'], ['f', 'AddPolicy'], ['', '('], ['s', '"orders:write"'], ['', ', p => p.'], ['f', 'RequireClaim'], ['', '('], ['s', '"scope"'], ['', ', '], ['s', '"orders"'], ['', '));'] ] },
    { label: 'DataAnnotations (async)', desc: 'The body binds to a record and is validated before any business code runs; bad input returns a 400 ValidationProblem.', code: [
      ['k', 'public sealed record '], ['t', 'CreateOrder'], ['', '(\n'], ['', '    ['], ['t', 'Range'], ['', '(1, '], ['k', 'int'], ['', '.MaxValue)] '], ['k', 'int '], ['', 'ProductId,\n'], ['', '    ['], ['t', 'Range'], ['', '(1, 100)] '], ['k', 'int '], ['', 'Quantity);'] ] },
    { label: 'Use case + domain', desc: 'The application service loads the product, the domain enforces stock rules and returns a union result.', code: [
      ['k', 'public union '], ['t', 'PlaceResult'], ['', '('], ['t', 'Order'], ['', ', '], ['t', 'OutOfStock'], ['', ', '], ['t', 'Invalid'], ['', ');\n\n'],
      ['k', 'if '], ['', '(!product.'], ['f', 'TryReserve'], ['', '(cmd.Quantity))\n'], ['', '    '], ['k', 'return new '], ['t', 'OutOfStock'], ['', '(product.Id);'] ] },
    { label: 'EF Core → SQL Server', desc: 'EF Core saves the order and the stock change in one transaction; a rowversion column guards against concurrent updates.', code: [
      ['', 'db.Orders.'], ['f', 'Add'], ['', '(order);\n'], ['k', 'await '], ['', 'db.'], ['f', 'SaveChangesAsync'], ['', '(ct);  '], ['c', '// one transaction\n'], ['c', '// DbUpdateConcurrencyException → 409'] ] },
    { label: '201 Created', desc: 'The endpoint maps the result to a typed response — 201 with a Location header, or ProblemDetails for errors.', code: [
      ['', 'HTTP/2 '], ['s', '201 Created\n'], ['', 'Location: /orders/9f2c…\n\n'], ['', '{ "id": "9f2c…", "status": "Pending", "total": 59.98 }'] ] },
  ]},
  php: { steps: [
    { label: 'Router → api.php', desc: 'Laravel’s HTTP kernel receives the request and the router matches the POST route in routes/api.php.', code: [
      ['t', 'Route'], ['', '::'], ['f', 'post'], ['', '('], ['s', "'/orders'"], ['', ', ['], ['t', 'OrderController'], ['', '::'], ['k', 'class'], ['', ', '], ['s', "'store'"], ['', '])\n'], ['', '    ->'], ['f', 'middleware'], ['', '(['], ['s', "'auth:sanctum'"], ['', ', '], ['s', "'throttle:api'"], ['', ']);'] ] },
    { label: 'Sanctum + throttle', desc: 'Sanctum authenticates the token, the rate limiter counts the call, and a Policy checks the user can create orders.', code: [
      ['n', '$this'], ['', '->'], ['f', 'authorize'], ['', '('], ['s', "'create'"], ['', ', '], ['t', 'Order'], ['', '::'], ['k', 'class'], ['', ');'] ] },
    { label: 'FormRequest rules', desc: 'StoreOrderRequest validates the payload; invalid input returns 422 before the controller body runs.', code: [
      ['k', 'public function '], ['f', 'rules'], ['', '(): '], ['k', 'array\n'], ['', '{\n'], ['', '    '], ['k', 'return '], ['', '[\n'], ['', '        '], ['s', "'product_id'"], ['', ' => '], ['s', "'required|exists:products,id'"], ['', ',\n'], ['', '        '], ['s', "'quantity'"], ['', '   => '], ['s', "'required|integer|between:1,100'"], ['', ',\n'], ['', '    ];\n}'] ] },
    { label: 'Action / service', desc: 'A PlaceOrder action holds the business rules and runs inside a database transaction.', code: [
      ['n', '$product '], ['', '= '], ['t', 'Product'], ['', '::'], ['f', 'lockForUpdate'], ['', '()->'], ['f', 'findOrFail'], ['', '('], ['n', '$id'], ['', ');\n'], ['k', 'abort_if'], ['', '('], ['n', '$product'], ['', '->stock < '], ['n', '$qty'], ['', ', 409);'] ] },
    { label: 'Eloquent → MySQL', desc: 'Eloquent writes the order and line items; an invoice job is queued on Redis for after the commit.', code: [
      ['n', '$order '], ['', '= '], ['n', '$user'], ['', '->orders()->'], ['f', 'create'], ['', '('], ['n', '$data'], ['', ');\n'], ['t', 'SendInvoice'], ['', '::'], ['f', 'dispatch'], ['', '('], ['n', '$order'], ['', ')->'], ['f', 'afterCommit'], ['', '();'] ] },
    { label: 'JsonResource 201', desc: 'OrderResource shapes the JSON so the API contract never leaks database columns.', code: [
      ['', 'HTTP/1.1 '], ['s', '201 Created\n\n'], ['', '{ "data": { "id": 812, "status": "pending", "total": "59.98" } }'] ] },
  ]},
  node: { steps: [
    { label: 'Express adapter → route', desc: 'NestJS (on its Express adapter) routes the POST to OrdersController.create.', code: [
      ['', '@'], ['f', 'Controller'], ['', '('], ['s', "'orders'"], ['', ')\n'], ['k', 'export class '], ['t', 'OrdersController '], ['', '{ @'], ['f', 'Post'], ['', '() '], ['f', 'create'], ['', '() {} }'] ] },
    { label: 'JwtAuthGuard', desc: 'A guard verifies the JWT and attaches the user; a roles guard checks permissions.', code: [
      ['', '@'], ['f', 'UseGuards'], ['', '('], ['t', 'JwtAuthGuard'], ['', ', '], ['t', 'RolesGuard'], ['', ')\n'], ['', '@'], ['f', 'Roles'], ['', '('], ['s', "'customer'"], ['', ')'] ] },
    { label: 'ValidationPipe + DTO', desc: 'The global ValidationPipe turns the body into a typed DTO and rejects bad input with 400.', code: [
      ['k', 'export class '], ['t', 'CreateOrderDto '], ['', '{\n'], ['', '  @'], ['f', 'IsInt'], ['', '() @'], ['f', 'Min'], ['', '(1) productId: '], ['t', 'number'], ['', ';\n'], ['', '  @'], ['f', 'IsInt'], ['', '() @'], ['f', 'Max'], ['', '(100) quantity: '], ['t', 'number'], ['', ';\n}'] ] },
    { label: 'OrdersService', desc: 'The injected service applies the stock rules and throws a typed ConflictException when stock runs out.', code: [
      ['k', 'if '], ['', '(product.stock < dto.quantity)\n'], ['', '  '], ['k', 'throw new '], ['t', 'ConflictException'], ['', '('], ['s', "'Out of stock'"], ['', ');'] ] },
    { label: 'Transaction → database', desc: 'The order and the stock update are written in one database transaction.', code: [
      ['k', 'await this'], ['', '.db.'], ['f', '$transaction'], ['', '(['], ['', '\n'], ['', '  '], ['k', 'this'], ['', '.db.order.'], ['f', 'create'], ['', '({ data }),\n'], ['', '  '], ['k', 'this'], ['', '.db.product.'], ['f', 'update'], ['', '({ where, data: { stock: { decrement: qty } } }),\n'], ['', ']);'] ] },
    { label: 'Interceptor → 201', desc: 'An interceptor shapes the response; exceptions become consistent JSON errors via an exception filter.', code: [
      ['', 'HTTP/1.1 '], ['s', '201 Created\n\n'], ['', '{ "id": "ord_7Kq…", "status": "PENDING" }'] ] },
  ]},
};

export const terminalScript = [
  { cmd: 'dotnet new webapi -n Orders.Api' },
  { out: 'The template "ASP.NET Core Web API" was created successfully.', cls: 'ok' },
  { cmd: 'dotnet ef migrations add InitialCreate' },
  { out: 'Build started…', cls: 'd' }, { out: 'Build succeeded.', cls: 'd' }, { out: 'Done.', cls: 'ok', wait: 400 },
  { cmd: 'php artisan make:model Order -mfc' },
  { out: '   INFO  Model [app/Models/Order.php] created successfully.', cls: 'ok' },
  { out: '   INFO  Migration [..._create_orders_table.php] created successfully.', cls: 'ok' },
  { out: '   INFO  Controller [app/Http/Controllers/OrderController.php] created successfully.', cls: 'ok', wait: 400 },
  { cmd: 'npx nest g resource orders' },
  { out: '? What transport layer do you use? REST API', cls: 'd' },
  { out: 'CREATE src/orders/orders.controller.ts', cls: 'ok' },
  { out: 'CREATE src/orders/orders.service.ts', cls: 'ok' },
  { out: 'UPDATE src/app.module.ts', cls: 'ok', wait: 400 },
];
