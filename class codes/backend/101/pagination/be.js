import express from 'express'

const app = express()

app.get('/api/v1/books', async function(req,res){

    const page = Number(req.query.page)
    const limit = Number(req.query.limit)

    const start = (page - 1) * limit

    const items = books.slice(start, start + limit)

    res.json({
        data: items,
        pagination: {
        page,
        limit,
        total: books.length,
        totalPages: Math.ceil(books.length / limit),
        hasNext: start + limit < books.length,
    }
    })
})