const express = require('express');
const mongoose = require('mongoose');
const nodemailer = require('nodemailer');
const app = express();

app.set('view engine', 'ejs');
app.use(express.static('public'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// الاتصال بقاعدة البيانات
mongoose.connect('mongodb+srv://telfahm305_db_user:m73vTePctyuFgnU@cluster0.v8e7trj.mongodb.net/myDatabase');

const User = mongoose.model('User', new mongoose.Schema({
    nationalId: String, phone: String, email: String, password: String
}));

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: { user: 'telfahm305@gmail.com', pass: 'ziixzhelrxwlouwz' }
});

// المسارات (هنا يظهر الموقع الرئيسي عند الدخول للمرة الأولى)
app.get('/', (req, res) => res.render('index')); 
app.get('/login', (req, res) => res.render('login'));
app.get('/dashboard', (req, res) => res.render('dashboard'));

// تسجيل المستخدم وإرسال الكود
app.post('/api/register', async (req, res) => {
    try {
        const newUser = new User(req.body);
        await newUser.save();
        const code = Math.floor(100000 + Math.random() * 900000);
        await transporter.sendMail({
            from: 'telfahm305@gmail.com',
            to: req.body.email,
            subject: 'رمز التحقق الخاص بك',
            text: 'رمز التحقق هو: ' + code
        });
        res.json({ success: true, code: code });
    } catch (e) { res.json({ success: false }); }
});

app.post('/api/login', async (req, res) => {
    const user = await User.findOne({ email: req.body.email, password: req.body.password });
    res.json({ success: !!user });
});

app.listen(5000, () => console.log('Server is running on http://localhost:5000'));