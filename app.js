require('dotenv').config({quiet:true});
const express = require('express');
const PORT = process.env.PORT;
const authRouter = require('./routes/auth.routes')
const productRouter = require('./routes/product.routes')
const orderRouter = require('./routes/order.routes')

const app = express();
app.use(express.json())
app.use('/users', authRouter);
app.use('/products', productRouter)
app.use('/orders', orderRouter)

app.listen(PORT, () => {
    console.log(`Server is running on PORT:${PORT}`);
})