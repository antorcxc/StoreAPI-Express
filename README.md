<h1>StoreAPI</h1>

Technologies
Language: Typescript
Backend Library: Express
ORM: Prisma
Database: SQLite

Structure
Model, Controller, Routes, Middleware (with auth, error, validate files inside), app.ts, server.ts.

Important notes
-Avoid N+1 Queries when using Prisma
-Do not  pass raw req.body to Prisma
-Omit sensitive fields on reads
-Use express-rate-limit
-Leave explicit comments explaining what each block of code does, since i'll use the API to check on express patterns and learn their use.

DB Structure

-client (id, name, email, phone)

-supplier (id, name, contactEmail)

-product (id, name, sku, salePrice, stockQuantity)

-order (id, clientId, deliveryId?, status, deliveryStatus, shippingAddress, totalAmount, deliveredAt, createdAt)

-transaction (id, supplierId?, orderId?, type, totalAmount, createdAt)

-delivery (id, name, email, phone, vehicleType, licensePlate, isActive)

-product_order (orderId, productId, quantity, unitPrice)

-supplier_product (supplierId, productId, costPrice)

-product_transaction (transactionId, productId, quantity)

<br>
<h1>Aditional Info</h1>
API can not generate JWT tokens yet and SQLite migration have not started
