const express = require('express');
const { engine } = require('express-handlebars');
const dbo = require('./db');
const app = express();

app.engine('hbs', engine({ extname: 'hbs', defaultLayout: false }));
app.set('view engine', 'hbs');

app.use(express.urlencoded({ extended: false }));

const object = dbo.object_id;

app.get('/', async (req, res, next) => {
    const database = await dbo.getDatabase();
    const collection = database.collection('books');
    const cursor = collection.find({});
    let books = await cursor.toArray();

    let message = '';
    let edit_book = '';
    let edit_id = '';
    let delete_id = '';

    if (req.query.edit_id) {
        edit_id = req.query.edit_id;
        if (object.isValid(edit_id)) {
            edit_book = await collection.findOne({ _id: new object(edit_id) });
        }
    }

    if (req.query.delete_id) {
        delete_id = req.query.delete_id;
        if (object.isValid(delete_id)) {
            await collection.deleteOne({ _id: new object(delete_id) });
            return res.redirect('/?status=3');
        }
    }

    switch (req.query.status) {
        case '1':
            message = 'Data inserted Successfully';
            break;
        case '3':
            message = 'Data Deleted Successfully';
            break;
        default:
            break;
    }

    res.render('index', { message, books, edit_book, edit_id });
});

app.post('/created', async (req, res, next) => {
    const database = await dbo.getDatabase();
    const collection = database.collection('books');
    const data = { title: req.body.title, author: req.body.author };
    await collection.insertOne(data);
    res.redirect('/?status=1');
});

app.post('/Update_book/:edit_id', async (req, res, next) => {
    const database = await dbo.getDatabase();
    const collection = database.collection('books');
    const data = { title: req.body.title, author: req.body.author };

    const edit_id = req.params.edit_id;
    if (object.isValid(edit_id)) {
        await collection.updateOne({ _id: new object(edit_id) }, { $set: data });
    }
    res.redirect('/?status=1');
});

app.listen(3000, () => {
    console.log('http://localhost:3000');
});
